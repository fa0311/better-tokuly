<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.notify.v1.PushChannelKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PushChannelKind
{
    public const PUSH_CHANNEL_KIND_UNSPECIFIED = 0;
    public const PUSH_CHANNEL_KIND_WEB_PUSH = 1;
    public const PUSH_CHANNEL_KIND_FCM = 2;
    public const PUSH_CHANNEL_KIND_APNS = 3;
    public const PUSH_CHANNEL_KIND_APNS_VOIP = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'PUSH_CHANNEL_KIND_UNSPECIFIED' => 0,
        'PUSH_CHANNEL_KIND_WEB_PUSH' => 1,
        'PUSH_CHANNEL_KIND_FCM' => 2,
        'PUSH_CHANNEL_KIND_APNS' => 3,
        'PUSH_CHANNEL_KIND_APNS_VOIP' => 4,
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
