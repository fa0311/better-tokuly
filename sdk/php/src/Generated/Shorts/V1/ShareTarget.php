<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.shorts.v1.ShareTarget`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ShareTarget
{
    public const SHARE_TARGET_UNSPECIFIED = 0;
    public const SHARE_TARGET_COPY_LINK = 1;
    public const SHARE_TARGET_CHAT = 2;
    public const SHARE_TARGET_NOTE = 3;
    public const SHARE_TARGET_SYSTEM = 4;
    public const SHARE_TARGET_QR_CODE = 5;
    public const SHARE_TARGET_OTHER = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'SHARE_TARGET_UNSPECIFIED' => 0,
        'SHARE_TARGET_COPY_LINK' => 1,
        'SHARE_TARGET_CHAT' => 2,
        'SHARE_TARGET_NOTE' => 3,
        'SHARE_TARGET_SYSTEM' => 4,
        'SHARE_TARGET_QR_CODE' => 5,
        'SHARE_TARGET_OTHER' => 6,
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
