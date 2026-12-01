<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.admin.v1.AnnouncementCategory`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class AnnouncementCategory
{
    public const ANNOUNCEMENT_CATEGORY_UNSPECIFIED = 0;
    public const ANNOUNCEMENT_CATEGORY_UPDATE = 1;
    public const ANNOUNCEMENT_CATEGORY_MAINTENANCE = 2;
    public const ANNOUNCEMENT_CATEGORY_EVENT = 3;
    public const ANNOUNCEMENT_CATEGORY_IMPORTANT = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'ANNOUNCEMENT_CATEGORY_UNSPECIFIED' => 0,
        'ANNOUNCEMENT_CATEGORY_UPDATE' => 1,
        'ANNOUNCEMENT_CATEGORY_MAINTENANCE' => 2,
        'ANNOUNCEMENT_CATEGORY_EVENT' => 3,
        'ANNOUNCEMENT_CATEGORY_IMPORTANT' => 4,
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
