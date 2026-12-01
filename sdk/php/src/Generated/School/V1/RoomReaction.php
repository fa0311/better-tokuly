<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.RoomReaction`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class RoomReaction
{
    public const ROOM_REACTION_UNSPECIFIED = 0;
    public const ROOM_REACTION_CHEER = 1;
    public const ROOM_REACTION_CLAP = 2;
    public const ROOM_REACTION_FIRE = 3;
    public const ROOM_REACTION_COFFEE = 4;
    public const ROOM_REACTION_WAVE = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'ROOM_REACTION_UNSPECIFIED' => 0,
        'ROOM_REACTION_CHEER' => 1,
        'ROOM_REACTION_CLAP' => 2,
        'ROOM_REACTION_FIRE' => 3,
        'ROOM_REACTION_COFFEE' => 4,
        'ROOM_REACTION_WAVE' => 5,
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
