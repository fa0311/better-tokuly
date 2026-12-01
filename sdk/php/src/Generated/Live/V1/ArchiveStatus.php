<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.live.v1.ArchiveStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ArchiveStatus
{
    public const ARCHIVE_STATUS_UNSPECIFIED = 0;
    public const ARCHIVE_STATUS_NONE = 1;
    public const ARCHIVE_STATUS_PENDING = 2;
    public const ARCHIVE_STATUS_PROCESSING = 3;
    public const ARCHIVE_STATUS_READY = 4;
    public const ARCHIVE_STATUS_FAILED = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'ARCHIVE_STATUS_UNSPECIFIED' => 0,
        'ARCHIVE_STATUS_NONE' => 1,
        'ARCHIVE_STATUS_PENDING' => 2,
        'ARCHIVE_STATUS_PROCESSING' => 3,
        'ARCHIVE_STATUS_READY' => 4,
        'ARCHIVE_STATUS_FAILED' => 5,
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
