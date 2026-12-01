<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.admin.v1.ServerSettingSource`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class ServerSettingSource
{
    public const SERVER_SETTING_SOURCE_UNSPECIFIED = 0;
    public const SERVER_SETTING_SOURCE_DEFAULT = 1;
    public const SERVER_SETTING_SOURCE_CONSOLE = 2;
    public const SERVER_SETTING_SOURCE_FILE = 3;
    public const SERVER_SETTING_SOURCE_ENVIRONMENT = 4;
    public const SERVER_SETTING_SOURCE_COMMAND_LINE = 5;

    /** @var array<string,int> */
    public const VALUES = [
        'SERVER_SETTING_SOURCE_UNSPECIFIED' => 0,
        'SERVER_SETTING_SOURCE_DEFAULT' => 1,
        'SERVER_SETTING_SOURCE_CONSOLE' => 2,
        'SERVER_SETTING_SOURCE_FILE' => 3,
        'SERVER_SETTING_SOURCE_ENVIRONMENT' => 4,
        'SERVER_SETTING_SOURCE_COMMAND_LINE' => 5,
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
