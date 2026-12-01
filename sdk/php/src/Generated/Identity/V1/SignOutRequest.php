<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.SignOutRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SignOutRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.SignOutRequest';

    public ?bool $all_sessions = null;
    public ?bool $all_accounts_on_device = null;
    /** @var list<string> */
    public array $parked_refresh_tokens = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['all_sessions', 'allSessions', 1, 'bool', 'optional', null],
        ['all_accounts_on_device', 'allAccountsOnDevice', 2, 'bool', 'optional', null],
        ['parked_refresh_tokens', 'parkedRefreshTokens', 3, 'string', 'repeated', null],
        ];
    }
}
