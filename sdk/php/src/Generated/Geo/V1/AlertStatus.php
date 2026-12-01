<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.AlertStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AlertStatus
{
    public const ALERT_STATUS_UNSPECIFIED = 0;
    public const ALERT_STATUS_PENDING_APPROVAL = 1;
    public const ALERT_STATUS_ACTIVE = 2;
    public const ALERT_STATUS_DECLINED = 3;
    public const ALERT_STATUS_FIRED = 4;
    public const ALERT_STATUS_EXPIRED = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'ALERT_STATUS_UNSPECIFIED' => 0,
        'ALERT_STATUS_PENDING_APPROVAL' => 1,
        'ALERT_STATUS_ACTIVE' => 2,
        'ALERT_STATUS_DECLINED' => 3,
        'ALERT_STATUS_FIRED' => 4,
        'ALERT_STATUS_EXPIRED' => 5,
    ];

    private function __construct()
    {
    }

    public static function nameFor(int $number): ?string
    {
        $name = array_search($number, self::VALUES, true);
        return $name === false ? null : (string) $name;
    }

    public static function valueFor(string $name): ?int
    {
        return self::VALUES[$name] ?? null;
    }
}
