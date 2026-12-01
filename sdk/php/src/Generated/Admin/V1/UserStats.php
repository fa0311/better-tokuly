<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.UserStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UserStats extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.UserStats';

    public string|int|null $total = null;
    public string|int|null $new_today = null;
    public string|int|null $new_7d = null;
    public string|int|null $active_sessions = null;
    public string|int|null $active_today = null;
    public string|int|null $active_7d = null;
    public string|int|null $active_30d = null;
    public string|int|null $suspended = null;
    public string|int|null $deletion_scheduled = null;
    public string|int|null $verified = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['total', 'total', 1, 'int64', 'optional', null],
        ['new_today', 'newToday', 2, 'int64', 'optional', null],
        ['new_7d', 'new7d', 3, 'int64', 'optional', null],
        ['active_sessions', 'activeSessions', 4, 'int64', 'optional', null],
        ['active_today', 'activeToday', 5, 'int64', 'optional', null],
        ['active_7d', 'active7d', 6, 'int64', 'optional', null],
        ['active_30d', 'active30d', 7, 'int64', 'optional', null],
        ['suspended', 'suspended', 8, 'int64', 'optional', null],
        ['deletion_scheduled', 'deletionScheduled', 9, 'int64', 'optional', null],
        ['verified', 'verified', 10, 'int64', 'optional', null],
        ];
    }
}
