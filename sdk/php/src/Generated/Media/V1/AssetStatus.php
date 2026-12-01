<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.media.v1.AssetStatus`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AssetStatus
{
    public const ASSET_STATUS_UNSPECIFIED = 0;
    public const ASSET_STATUS_UPLOADING = 1;
    public const ASSET_STATUS_PROCESSING = 2;
    public const ASSET_STATUS_READY = 3;
    public const ASSET_STATUS_FAILED = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'ASSET_STATUS_UNSPECIFIED' => 0,
        'ASSET_STATUS_UPLOADING' => 1,
        'ASSET_STATUS_PROCESSING' => 2,
        'ASSET_STATUS_READY' => 3,
        'ASSET_STATUS_FAILED' => 4,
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
