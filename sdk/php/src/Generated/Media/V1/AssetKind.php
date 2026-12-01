<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.media.v1.AssetKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AssetKind
{
    public const ASSET_KIND_UNSPECIFIED = 0;
    public const ASSET_KIND_IMAGE = 1;
    public const ASSET_KIND_VIDEO = 2;
    public const ASSET_KIND_AUDIO = 3;
    public const ASSET_KIND_FILE = 4;
    public const ASSET_KIND_ANIMATION = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'ASSET_KIND_UNSPECIFIED' => 0,
        'ASSET_KIND_IMAGE' => 1,
        'ASSET_KIND_VIDEO' => 2,
        'ASSET_KIND_AUDIO' => 3,
        'ASSET_KIND_FILE' => 4,
        'ASSET_KIND_ANIMATION' => 5,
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
