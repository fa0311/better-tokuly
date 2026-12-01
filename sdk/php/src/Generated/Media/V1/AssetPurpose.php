<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.media.v1.AssetPurpose`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AssetPurpose
{
    public const ASSET_PURPOSE_UNSPECIFIED = 0;
    public const ASSET_PURPOSE_AVATAR = 1;
    public const ASSET_PURPOSE_AVATAR_VIDEO = 2;
    public const ASSET_PURPOSE_BANNER = 3;
    public const ASSET_PURPOSE_CHAT_IMAGE = 4;
    public const ASSET_PURPOSE_CHAT_VIDEO = 5;
    public const ASSET_PURPOSE_CHAT_AUDIO = 6;
    public const ASSET_PURPOSE_CHAT_FILE = 7;
    public const ASSET_PURPOSE_NOTE_IMAGE = 8;
    public const ASSET_PURPOSE_NOTE_VIDEO = 9;
    public const ASSET_PURPOSE_STORY = 10;
    public const ASSET_PURPOSE_STAMP = 11;
    public const ASSET_PURPOSE_VIDEO = 12;
    public const ASSET_PURPOSE_SHORT = 13;
    public const ASSET_PURPOSE_THUMBNAIL = 14;
    public const ASSET_PURPOSE_SUBTITLE = 15;
    public const ASSET_PURPOSE_PLACE_PHOTO = 16;
    public const ASSET_PURPOSE_DAY_MEMO = 17;
    public const ASSET_PURPOSE_CHANNEL_ICON = 18;
    public const ASSET_PURPOSE_CHANNEL_BANNER = 19;
    public const ASSET_PURPOSE_LIVE_ARCHIVE = 20;
    public const ASSET_PURPOSE_COMMENT_IMAGE = 21;
    public const ASSET_PURPOSE_CUSTOM_EMOJI = 22;
    public const ASSET_PURPOSE_COMMUNITY_ICON = 23;
    public const ASSET_PURPOSE_COMMUNITY_BANNER = 24;
    public const ASSET_PURPOSE_MOMENT = 25;
    public const ASSET_PURPOSE_REALMOJI = 26;
    public const ASSET_PURPOSE_LOCATION_IMPORT = 27;

    /** @var array<string,int> */
    public const VALUES = [
        'ASSET_PURPOSE_UNSPECIFIED' => 0,
        'ASSET_PURPOSE_AVATAR' => 1,
        'ASSET_PURPOSE_AVATAR_VIDEO' => 2,
        'ASSET_PURPOSE_BANNER' => 3,
        'ASSET_PURPOSE_CHAT_IMAGE' => 4,
        'ASSET_PURPOSE_CHAT_VIDEO' => 5,
        'ASSET_PURPOSE_CHAT_AUDIO' => 6,
        'ASSET_PURPOSE_CHAT_FILE' => 7,
        'ASSET_PURPOSE_NOTE_IMAGE' => 8,
        'ASSET_PURPOSE_NOTE_VIDEO' => 9,
        'ASSET_PURPOSE_STORY' => 10,
        'ASSET_PURPOSE_STAMP' => 11,
        'ASSET_PURPOSE_VIDEO' => 12,
        'ASSET_PURPOSE_SHORT' => 13,
        'ASSET_PURPOSE_THUMBNAIL' => 14,
        'ASSET_PURPOSE_SUBTITLE' => 15,
        'ASSET_PURPOSE_PLACE_PHOTO' => 16,
        'ASSET_PURPOSE_DAY_MEMO' => 17,
        'ASSET_PURPOSE_CHANNEL_ICON' => 18,
        'ASSET_PURPOSE_CHANNEL_BANNER' => 19,
        'ASSET_PURPOSE_LIVE_ARCHIVE' => 20,
        'ASSET_PURPOSE_COMMENT_IMAGE' => 21,
        'ASSET_PURPOSE_CUSTOM_EMOJI' => 22,
        'ASSET_PURPOSE_COMMUNITY_ICON' => 23,
        'ASSET_PURPOSE_COMMUNITY_BANNER' => 24,
        'ASSET_PURPOSE_MOMENT' => 25,
        'ASSET_PURPOSE_REALMOJI' => 26,
        'ASSET_PURPOSE_LOCATION_IMPORT' => 27,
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
