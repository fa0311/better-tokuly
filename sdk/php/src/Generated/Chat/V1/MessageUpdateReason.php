<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.chat.v1.MessageUpdateReason`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MessageUpdateReason
{
    public const MESSAGE_UPDATE_REASON_UNSPECIFIED = 0;
    public const MESSAGE_UPDATE_REASON_EDITED = 1;
    public const MESSAGE_UPDATE_REASON_DELETED = 2;
    public const MESSAGE_UPDATE_REASON_LINK_PREVIEW = 3;
    public const MESSAGE_UPDATE_REASON_ATTACHMENT = 4;
    public const MESSAGE_UPDATE_REASON_PINNED = 5;
    public const MESSAGE_UPDATE_REASON_UNPINNED = 6;
    public const MESSAGE_UPDATE_REASON_CALL = 7;
    public const MESSAGE_UPDATE_REASON_POV = 8;

    /** @var array<string,int> */
    public const VALUES = [
        'MESSAGE_UPDATE_REASON_UNSPECIFIED' => 0,
        'MESSAGE_UPDATE_REASON_EDITED' => 1,
        'MESSAGE_UPDATE_REASON_DELETED' => 2,
        'MESSAGE_UPDATE_REASON_LINK_PREVIEW' => 3,
        'MESSAGE_UPDATE_REASON_ATTACHMENT' => 4,
        'MESSAGE_UPDATE_REASON_PINNED' => 5,
        'MESSAGE_UPDATE_REASON_UNPINNED' => 6,
        'MESSAGE_UPDATE_REASON_CALL' => 7,
        'MESSAGE_UPDATE_REASON_POV' => 8,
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
