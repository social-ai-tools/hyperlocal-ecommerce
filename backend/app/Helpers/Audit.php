<?php

namespace App\Helpers;

use App\Models\AuditLog;
use Illuminate\Http\Request;

class Audit
{
    public static function record(?int $userId, string $action, string $details = '', ?Request $request = null, array $meta = []): void
    {
        AuditLog::create([
            'user_id' => $userId,
            'action' => $action,
            'details' => $details,
            'ip_address' => $request?->ip() ?? '127.0.0.1',
            'user_agent' => substr((string) ($request?->userAgent() ?? ''), 0, 255),
            'metadata' => empty($meta) ? null : $meta,
        ]);
    }
}
