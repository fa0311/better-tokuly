<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.DeviceLoginStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class DeviceLoginStatus
{
    public const DEVICE_LOGIN_STATUS_UNSPECIFIED = 0;
    public const DEVICE_LOGIN_STATUS_PENDING = 1;
    public const DEVICE_LOGIN_STATUS_APPROVED = 2;
    public const DEVICE_LOGIN_STATUS_DENIED = 3;
    public const DEVICE_LOGIN_STATUS_EXPIRED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'DEVICE_LOGIN_STATUS_UNSPECIFIED' => 0,
        'DEVICE_LOGIN_STATUS_PENDING' => 1,
        'DEVICE_LOGIN_STATUS_APPROVED' => 2,
        'DEVICE_LOGIN_STATUS_DENIED' => 3,
        'DEVICE_LOGIN_STATUS_EXPIRED' => 4,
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
