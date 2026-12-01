<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

/**
 * Generated constants for enum `tokuly.dev.v1.CredentialKind`.
 *
 * Properties holding this enum accept the name (protoJSON string form)
 * or the number; unknown numbers pass through untouched.
 */
final class CredentialKind
{
    public const CREDENTIAL_KIND_UNSPECIFIED = 0;
    public const CREDENTIAL_KIND_SESSION = 1;
    public const CREDENTIAL_KIND_PERSONAL_TOKEN = 2;
    public const CREDENTIAL_KIND_APP = 3;
    public const CREDENTIAL_KIND_BOT = 4;

    /** @var array<string,int> */
    public const VALUES = [
        'CREDENTIAL_KIND_UNSPECIFIED' => 0,
        'CREDENTIAL_KIND_SESSION' => 1,
        'CREDENTIAL_KIND_PERSONAL_TOKEN' => 2,
        'CREDENTIAL_KIND_APP' => 3,
        'CREDENTIAL_KIND_BOT' => 4,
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
