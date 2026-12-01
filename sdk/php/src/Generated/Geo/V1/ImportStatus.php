<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.geo.v1.ImportStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ImportStatus
{
    public const IMPORT_STATUS_UNSPECIFIED = 0;
    public const IMPORT_STATUS_QUEUED = 1;
    public const IMPORT_STATUS_READING = 2;
    public const IMPORT_STATUS_COMPLETED = 3;
    public const IMPORT_STATUS_FAILED = 4;
    public const IMPORT_STATUS_CANCELLED = 5;
    public const IMPORT_STATUS_UNDONE = 6;

    /** @var array<string,int> */
    public const VALUES = [
        'IMPORT_STATUS_UNSPECIFIED' => 0,
        'IMPORT_STATUS_QUEUED' => 1,
        'IMPORT_STATUS_READING' => 2,
        'IMPORT_STATUS_COMPLETED' => 3,
        'IMPORT_STATUS_FAILED' => 4,
        'IMPORT_STATUS_CANCELLED' => 5,
        'IMPORT_STATUS_UNDONE' => 6,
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
