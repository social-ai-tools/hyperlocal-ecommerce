<?php

namespace App\Http\Controllers;

use App\Helpers\Audit;
use App\Models\Address;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'phone' => ['required', 'string', 'max:20'],
            'password' => ['required', 'confirmed', Password::min(8)->mixedCase()->numbers()->symbols()],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => strtolower($data['email']),
            'phone' => $data['phone'],
            'role' => 'customer',
            'password' => Hash::make($data['password']),
        ]);

        Audit::record($user->id, 'user_registered', 'Customer registered: ' . $user->email, $request);
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    public function login(Request $request)
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', strtolower($data['email']))->first();

        if ($user && $user->locked_until && $user->locked_until->isFuture()) {
            $minutes = max(1, now()->diffInMinutes($user->locked_until));
            return response()->json([
                'message' => "Account temporarily locked for {$minutes} minute(s) due to 5 failed login attempts.",
            ], 423);
        }

        if (!$user || !Hash::check($data['password'], $user->password)) {
            if ($user) {
                $attempts = $user->failed_attempts + 1;
                $updates = ['failed_attempts' => $attempts];
                if ($attempts >= 5) {
                    $updates['locked_until'] = now()->addMinutes(15);
                    Audit::record($user->id, 'account_locked', 'Locked 15 min after 5 failed logins', $request);
                } else {
                    Audit::record($user->id, 'login_failed', "Attempt {$attempts} failed", $request);
                }
                $user->update($updates);
            } else {
                Audit::record(null, 'login_failed', 'Unknown email: ' . strtolower($data['email']), $request);
            }

            return response()->json(['message' => 'Invalid email or password.'], 401);
        }

        $user->update(['failed_attempts' => 0, 'locked_until' => null]);
        Audit::record($user->id, 'login_success', 'Logged in as ' . $user->role, $request);
        $token = $user->createToken('auth-token')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    public function logout(Request $request)
    {
        $user = $request->user();
        $user->currentAccessToken()?->delete();
        Audit::record($user->id, 'logout', 'User logged out', $request);
        return response()->json(['message' => 'Logged out successfully.']);
    }

    public function me(Request $request)
    {
        return response()->json([
            'user' => $request->user()->load('addresses'),
        ]);
    }

    public function updateProfile(Request $request)
    {
        $user = $request->user();
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:20'],
        ]);
        $user->update($data);
        Audit::record($user->id, 'profile_updated', 'Profile details updated', $request);
        return response()->json(['user' => $user]);
    }

    public function storeAddress(Request $request)
    {
        $data = $request->validate([
            'label' => ['required', 'string', 'max:60'],
            'street' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:100'],
            'pincode' => ['required', 'string', 'max:12'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'is_default' => ['sometimes', 'boolean'],
        ]);

        if (!empty($data['is_default'])) {
            Address::where('user_id', $request->user()->id)->update(['is_default' => false]);
        }

        $address = $request->user()->addresses()->create($data);
        return response()->json(['address' => $address], 201);
    }

    public function deleteAddress(Request $request, Address $address)
    {
        if ($address->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $address->delete();
        return response()->json(['message' => 'Address removed.']);
    }
}
