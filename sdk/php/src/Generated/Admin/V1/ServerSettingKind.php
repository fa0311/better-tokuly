<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.admin.v1.ServerSettingKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ServerSettingKind
{
    public const SERVER_SETTING_KIND_UNSPECIFIED = 0;
    public const SERVER_SETTING_KIND_BOOL = 1;
    public const SERVER_SETTING_KIND_INTEGER = 2;
    public const SERVER_SETTING_KIND_NUMBER = 3;
    public const SERVER_SETTING_KIND_TEXT = 4;
    public const SERVER_SETTING_KIND_LIST = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'SERVER_SETTING_KIND_UNSPECIFIED' => 0,
        'SERVER_SETTING_KIND_BOOL' => 1,
        'SERVER_SETTING_KIND_INTEGER' => 2,
        'SERVER_SETTING_KIND_NUMBER' => 3,
        'SERVER_SETTING_KIND_TEXT' => 4,
        'SERVER_SETTING_KIND_LIST' => 5,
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
