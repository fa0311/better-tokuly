<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.identity.v1.Relationship`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class Relationship
{
    public const RELATIONSHIP_UNSPECIFIED = 0;
    public const RELATIONSHIP_NONE = 1;
    public const RELATIONSHIP_SELF = 2;
    public const RELATIONSHIP_FRIENDS = 3;
    public const RELATIONSHIP_REQUEST_SENT = 4;
    public const RELATIONSHIP_REQUEST_RECEIVED = 5;
    public const RELATIONSHIP_BLOCKED = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'RELATIONSHIP_UNSPECIFIED' => 0,
        'RELATIONSHIP_NONE' => 1,
        'RELATIONSHIP_SELF' => 2,
        'RELATIONSHIP_FRIENDS' => 3,
        'RELATIONSHIP_REQUEST_SENT' => 4,
        'RELATIONSHIP_REQUEST_RECEIVED' => 5,
        'RELATIONSHIP_BLOCKED' => 6,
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
