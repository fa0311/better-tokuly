<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.spaces.v1.ParticipantFilter`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ParticipantFilter
{
    public const PARTICIPANT_FILTER_UNSPECIFIED = 0;
    public const PARTICIPANT_FILTER_STAGE = 1;
    public const PARTICIPANT_FILTER_HANDS = 2;
    public const PARTICIPANT_FILTER_AUDIENCE = 3;
    public const PARTICIPANT_FILTER_PAST = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'PARTICIPANT_FILTER_UNSPECIFIED' => 0,
        'PARTICIPANT_FILTER_STAGE' => 1,
        'PARTICIPANT_FILTER_HANDS' => 2,
        'PARTICIPANT_FILTER_AUDIENCE' => 3,
        'PARTICIPANT_FILTER_PAST' => 4,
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
