<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.video.v1.VideoCategory`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class VideoCategory
{
    public const VIDEO_CATEGORY_UNSPECIFIED = 0;
    public const VIDEO_CATEGORY_GAMING = 1;
    public const VIDEO_CATEGORY_TALK = 2;
    public const VIDEO_CATEGORY_MUSIC = 3;
    public const VIDEO_CATEGORY_ENTERTAINMENT = 4;
    public const VIDEO_CATEGORY_DAILY_LIFE = 5;
    public const VIDEO_CATEGORY_TRAVEL = 6;
    public const VIDEO_CATEGORY_FOOD = 7;
    public const VIDEO_CATEGORY_SPORTS = 8;
    public const VIDEO_CATEGORY_EDUCATION = 9;
    public const VIDEO_CATEGORY_TECH = 10;
    public const VIDEO_CATEGORY_ART = 11;
    public const VIDEO_CATEGORY_PETS = 12;
    public const VIDEO_CATEGORY_NEWS = 13;
    public const VIDEO_CATEGORY_OTHER = 14;

    /** @var array<string,int> */
    public const VALUES = [
        'VIDEO_CATEGORY_UNSPECIFIED' => 0,
        'VIDEO_CATEGORY_GAMING' => 1,
        'VIDEO_CATEGORY_TALK' => 2,
        'VIDEO_CATEGORY_MUSIC' => 3,
        'VIDEO_CATEGORY_ENTERTAINMENT' => 4,
        'VIDEO_CATEGORY_DAILY_LIFE' => 5,
        'VIDEO_CATEGORY_TRAVEL' => 6,
        'VIDEO_CATEGORY_FOOD' => 7,
        'VIDEO_CATEGORY_SPORTS' => 8,
        'VIDEO_CATEGORY_EDUCATION' => 9,
        'VIDEO_CATEGORY_TECH' => 10,
        'VIDEO_CATEGORY_ART' => 11,
        'VIDEO_CATEGORY_PETS' => 12,
        'VIDEO_CATEGORY_NEWS' => 13,
        'VIDEO_CATEGORY_OTHER' => 14,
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
