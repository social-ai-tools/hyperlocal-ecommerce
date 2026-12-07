<?php

namespace App\Http\Middleware;

use App\Helpers\Audit;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RoleMiddleware
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (!$user || !in_array($user->role, $roles, true)) {
            Audit::record($user?->id, 'role_denied', 'Blocked access to ' . $request->path(), $request);
            return response()->json([
                'message' => 'Forbidden: you do not have permission to access this resource.',
            ], 403);
        }

        return $next($request);
    }
}
