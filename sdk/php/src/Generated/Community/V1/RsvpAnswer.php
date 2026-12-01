<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.community.v1.RsvpAnswer`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RsvpAnswer
{
    public const RSVP_ANSWER_UNSPECIFIED = 0;
    public const RSVP_ANSWER_GOING = 1;
    public const RSVP_ANSWER_INTERESTED = 2;
    public const RSVP_ANSWER_NOT_GOING = 3;

    /** @var array<string,int> */
    public const VALUES = [
        'RSVP_ANSWER_UNSPECIFIED' => 0,
        'RSVP_ANSWER_GOING' => 1,
        'RSVP_ANSWER_INTERESTED' => 2,
        'RSVP_ANSWER_NOT_GOING' => 3,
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
