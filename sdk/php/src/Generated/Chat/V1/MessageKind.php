<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.chat.v1.MessageKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MessageKind
{
    public const MESSAGE_KIND_UNSPECIFIED = 0;
    public const MESSAGE_KIND_TEXT = 1;
    public const MESSAGE_KIND_STAMP = 2;
    public const MESSAGE_KIND_MEDIA = 3;
    public const MESSAGE_KIND_LOCATION = 4;
    public const MESSAGE_KIND_HELLO = 5;
    public const MESSAGE_KIND_SYSTEM = 6;
    public const MESSAGE_KIND_CALL = 7;
    public const MESSAGE_KIND_POV_REQUEST = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'MESSAGE_KIND_UNSPECIFIED' => 0,
        'MESSAGE_KIND_TEXT' => 1,
        'MESSAGE_KIND_STAMP' => 2,
        'MESSAGE_KIND_MEDIA' => 3,
        'MESSAGE_KIND_LOCATION' => 4,
        'MESSAGE_KIND_HELLO' => 5,
        'MESSAGE_KIND_SYSTEM' => 6,
        'MESSAGE_KIND_CALL' => 7,
        'MESSAGE_KIND_POV_REQUEST' => 8,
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
