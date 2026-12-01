<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.search.v1.SearchKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class SearchKind
{
    public const SEARCH_KIND_UNSPECIFIED = 0;
    public const SEARCH_KIND_USER = 1;
    public const SEARCH_KIND_CHANNEL = 2;
    public const SEARCH_KIND_NOTE = 3;
    public const SEARCH_KIND_VIDEO = 4;
    public const SEARCH_KIND_SHORT = 5;
    public const SEARCH_KIND_LIVE = 6;
    public const SEARCH_KIND_CLIP = 7;
    public const SEARCH_KIND_PLAYLIST = 8;
    public const SEARCH_KIND_STAMP_PACK = 9;
    public const SEARCH_KIND_PLACE = 10;
    public const SEARCH_KIND_HASHTAG = 11;
    public const SEARCH_KIND_NEWS = 12;
    public const SEARCH_KIND_ANSWER = 13;
    public const SEARCH_KIND_EMOJI = 14;
    public const SEARCH_KIND_COMMUNITY = 15;
    public const SEARCH_KIND_THREAD = 16;
    public const SEARCH_KIND_SPACE = 17;

    /** @var array<string,int> */
    public const VALUES = [
        'SEARCH_KIND_UNSPECIFIED' => 0,
        'SEARCH_KIND_USER' => 1,
        'SEARCH_KIND_CHANNEL' => 2,
        'SEARCH_KIND_NOTE' => 3,
        'SEARCH_KIND_VIDEO' => 4,
        'SEARCH_KIND_SHORT' => 5,
        'SEARCH_KIND_LIVE' => 6,
        'SEARCH_KIND_CLIP' => 7,
        'SEARCH_KIND_PLAYLIST' => 8,
        'SEARCH_KIND_STAMP_PACK' => 9,
        'SEARCH_KIND_PLACE' => 10,
        'SEARCH_KIND_HASHTAG' => 11,
        'SEARCH_KIND_NEWS' => 12,
        'SEARCH_KIND_ANSWER' => 13,
        'SEARCH_KIND_EMOJI' => 14,
        'SEARCH_KIND_COMMUNITY' => 15,
        'SEARCH_KIND_THREAD' => 16,
        'SEARCH_KIND_SPACE' => 17,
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
