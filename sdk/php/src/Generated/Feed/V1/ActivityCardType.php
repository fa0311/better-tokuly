<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.feed.v1.ActivityCardType`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ActivityCardType
{
    public const ACTIVITY_CARD_TYPE_UNSPECIFIED = 0;
    public const ACTIVITY_CARD_TYPE_NOTE = 1;
    public const ACTIVITY_CARD_TYPE_STORY = 2;
    public const ACTIVITY_CARD_TYPE_VIDEO = 3;
    public const ACTIVITY_CARD_TYPE_SHORT = 4;
    public const ACTIVITY_CARD_TYPE_LIVE = 5;
    public const ACTIVITY_CARD_TYPE_CLIP = 6;
    public const ACTIVITY_CARD_TYPE_PLAYLIST = 7;
    public const ACTIVITY_CARD_TYPE_BUMP = 8;
    public const ACTIVITY_CARD_TYPE_FRIENDSHIP = 9;
    public const ACTIVITY_CARD_TYPE_PLACE = 10;
    public const ACTIVITY_CARD_TYPE_REGION = 11;
    public const ACTIVITY_CARD_TYPE_STAMP_PACK = 12;
    public const ACTIVITY_CARD_TYPE_CHANNEL = 13;
    public const ACTIVITY_CARD_TYPE_JOINED = 14;

    /** @var array<string,int> */
    public const VALUES = [
        'ACTIVITY_CARD_TYPE_UNSPECIFIED' => 0,
        'ACTIVITY_CARD_TYPE_NOTE' => 1,
        'ACTIVITY_CARD_TYPE_STORY' => 2,
        'ACTIVITY_CARD_TYPE_VIDEO' => 3,
        'ACTIVITY_CARD_TYPE_SHORT' => 4,
        'ACTIVITY_CARD_TYPE_LIVE' => 5,
        'ACTIVITY_CARD_TYPE_CLIP' => 6,
        'ACTIVITY_CARD_TYPE_PLAYLIST' => 7,
        'ACTIVITY_CARD_TYPE_BUMP' => 8,
        'ACTIVITY_CARD_TYPE_FRIENDSHIP' => 9,
        'ACTIVITY_CARD_TYPE_PLACE' => 10,
        'ACTIVITY_CARD_TYPE_REGION' => 11,
        'ACTIVITY_CARD_TYPE_STAMP_PACK' => 12,
        'ACTIVITY_CARD_TYPE_CHANNEL' => 13,
        'ACTIVITY_CARD_TYPE_JOINED' => 14,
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
