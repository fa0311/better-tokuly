<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.social.v1.MapReactionKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class MapReactionKind
{
    public const MAP_REACTION_KIND_UNSPECIFIED = 0;
    public const MAP_REACTION_KIND_HEARTS = 1;
    public const MAP_REACTION_KIND_EYES = 2;
    public const MAP_REACTION_KIND_DRINKS = 3;
    public const MAP_REACTION_KIND_EMOJI = 4;
    public const MAP_REACTION_KIND_STAMP = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'MAP_REACTION_KIND_UNSPECIFIED' => 0,
        'MAP_REACTION_KIND_HEARTS' => 1,
        'MAP_REACTION_KIND_EYES' => 2,
        'MAP_REACTION_KIND_DRINKS' => 3,
        'MAP_REACTION_KIND_EMOJI' => 4,
        'MAP_REACTION_KIND_STAMP' => 5,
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
