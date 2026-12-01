<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.notify.v1.PushPreview`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class PushPreview
{
    public const PUSH_PREVIEW_UNSPECIFIED = 0;
    public const PUSH_PREVIEW_FULL = 1;
    public const PUSH_PREVIEW_SENDER_ONLY = 2;
    public const PUSH_PREVIEW_HIDDEN = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'PUSH_PREVIEW_UNSPECIFIED' => 0,
        'PUSH_PREVIEW_FULL' => 1,
        'PUSH_PREVIEW_SENDER_ONLY' => 2,
        'PUSH_PREVIEW_HIDDEN' => 3,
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
