<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.school.v1.ClassStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ClassStatus
{
    public const CLASS_STATUS_UNSPECIFIED = 0;
    public const CLASS_STATUS_SCHEDULED = 1;
    public const CLASS_STATUS_CANCELLED = 2;
    public const CLASS_STATUS_REPLACED = 3;
    public const CLASS_STATUS_EXTRA = 4;
    public const CLASS_STATUS_MOVED_AWAY = 5;
    public const CLASS_STATUS_MOVED_HERE = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'CLASS_STATUS_UNSPECIFIED' => 0,
        'CLASS_STATUS_SCHEDULED' => 1,
        'CLASS_STATUS_CANCELLED' => 2,
        'CLASS_STATUS_REPLACED' => 3,
        'CLASS_STATUS_EXTRA' => 4,
        'CLASS_STATUS_MOVED_AWAY' => 5,
        'CLASS_STATUS_MOVED_HERE' => 6,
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
