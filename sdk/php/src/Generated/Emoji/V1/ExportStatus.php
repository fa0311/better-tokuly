<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.emoji.v1.ExportStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ExportStatus
{
    public const EXPORT_STATUS_UNSPECIFIED = 0;
    public const EXPORT_STATUS_QUEUED = 1;
    public const EXPORT_STATUS_RUNNING = 2;
    public const EXPORT_STATUS_READY = 3;
    public const EXPORT_STATUS_FAILED = 4;
    public const EXPORT_STATUS_EXPIRED = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'EXPORT_STATUS_UNSPECIFIED' => 0,
        'EXPORT_STATUS_QUEUED' => 1,
        'EXPORT_STATUS_RUNNING' => 2,
        'EXPORT_STATUS_READY' => 3,
        'EXPORT_STATUS_FAILED' => 4,
        'EXPORT_STATUS_EXPIRED' => 5,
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
