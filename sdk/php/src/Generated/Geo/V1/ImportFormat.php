<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.ImportFormat`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ImportFormat
{
    public const IMPORT_FORMAT_UNSPECIFIED = 0;
    public const IMPORT_FORMAT_TAKEOUT_RECORDS = 1;
    public const IMPORT_FORMAT_TAKEOUT_SEMANTIC = 2;
    public const IMPORT_FORMAT_TIMELINE_ANDROID = 3;
    public const IMPORT_FORMAT_TIMELINE_IOS = 4;
    public const IMPORT_FORMAT_GPX = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'IMPORT_FORMAT_UNSPECIFIED' => 0,
        'IMPORT_FORMAT_TAKEOUT_RECORDS' => 1,
        'IMPORT_FORMAT_TAKEOUT_SEMANTIC' => 2,
        'IMPORT_FORMAT_TIMELINE_ANDROID' => 3,
        'IMPORT_FORMAT_TIMELINE_IOS' => 4,
        'IMPORT_FORMAT_GPX' => 5,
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
