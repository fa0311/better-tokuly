<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Common\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.common.v1.SubjectType`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class SubjectType
{
    public const SUBJECT_TYPE_UNSPECIFIED = 0;
    public const SUBJECT_TYPE_USER = 1;
    public const SUBJECT_TYPE_CHANNEL = 2;
    public const SUBJECT_TYPE_NOTE = 3;
    public const SUBJECT_TYPE_STORY = 4;
    public const SUBJECT_TYPE_VIDEO = 5;
    public const SUBJECT_TYPE_SHORT = 6;
    public const SUBJECT_TYPE_LIVE_STREAM = 7;
    public const SUBJECT_TYPE_CLIP = 8;
    public const SUBJECT_TYPE_PLAYLIST = 9;
    public const SUBJECT_TYPE_COMMENT = 10;
    public const SUBJECT_TYPE_CHAT_MESSAGE = 11;
    public const SUBJECT_TYPE_LIVE_CHAT_MESSAGE = 12;
    public const SUBJECT_TYPE_STAMP_PACK = 13;
    public const SUBJECT_TYPE_STAMP = 14;
    public const SUBJECT_TYPE_PLACE = 15;
    public const SUBJECT_TYPE_NEWS_ARTICLE = 16;
    public const SUBJECT_TYPE_CUSTOM_EMOJI = 17;
    public const SUBJECT_TYPE_QUESTION = 18;
    public const SUBJECT_TYPE_PLAN = 19;
    public const SUBJECT_TYPE_SPACE = 20;
    public const SUBJECT_TYPE_COMMUNITY = 21;
    public const SUBJECT_TYPE_COMMUNITY_THREAD = 22;
    public const SUBJECT_TYPE_COMMUNITY_REPLY = 23;
    public const SUBJECT_TYPE_COMMUNITY_EVENT = 24;
    public const SUBJECT_TYPE_STUDY_ROOM = 25;
    public const SUBJECT_TYPE_APP = 26;
    public const SUBJECT_TYPE_MOMENT = 27;
    public const SUBJECT_TYPE_MOMENT_REACTION = 28;
    public const SUBJECT_TYPE_REMOTE_ACCOUNT = 29;

    /** @var array<string,int> */
    public const VALUES = [
        'SUBJECT_TYPE_UNSPECIFIED' => 0,
        'SUBJECT_TYPE_USER' => 1,
        'SUBJECT_TYPE_CHANNEL' => 2,
        'SUBJECT_TYPE_NOTE' => 3,
        'SUBJECT_TYPE_STORY' => 4,
        'SUBJECT_TYPE_VIDEO' => 5,
        'SUBJECT_TYPE_SHORT' => 6,
        'SUBJECT_TYPE_LIVE_STREAM' => 7,
        'SUBJECT_TYPE_CLIP' => 8,
        'SUBJECT_TYPE_PLAYLIST' => 9,
        'SUBJECT_TYPE_COMMENT' => 10,
        'SUBJECT_TYPE_CHAT_MESSAGE' => 11,
        'SUBJECT_TYPE_LIVE_CHAT_MESSAGE' => 12,
        'SUBJECT_TYPE_STAMP_PACK' => 13,
        'SUBJECT_TYPE_STAMP' => 14,
        'SUBJECT_TYPE_PLACE' => 15,
        'SUBJECT_TYPE_NEWS_ARTICLE' => 16,
        'SUBJECT_TYPE_CUSTOM_EMOJI' => 17,
        'SUBJECT_TYPE_QUESTION' => 18,
        'SUBJECT_TYPE_PLAN' => 19,
        'SUBJECT_TYPE_SPACE' => 20,
        'SUBJECT_TYPE_COMMUNITY' => 21,
        'SUBJECT_TYPE_COMMUNITY_THREAD' => 22,
        'SUBJECT_TYPE_COMMUNITY_REPLY' => 23,
        'SUBJECT_TYPE_COMMUNITY_EVENT' => 24,
        'SUBJECT_TYPE_STUDY_ROOM' => 25,
        'SUBJECT_TYPE_APP' => 26,
        'SUBJECT_TYPE_MOMENT' => 27,
        'SUBJECT_TYPE_MOMENT_REACTION' => 28,
        'SUBJECT_TYPE_REMOTE_ACCOUNT' => 29,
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
