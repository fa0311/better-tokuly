<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.SignInRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SignInRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.SignInRequest';

    public ?string $identifier = null;
    public ?string $password = null;
    public ?string $totp_code = null;
    public ?ClientInfo $client = null;
    public ?bool $add_account = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['identifier', 'identifier', 1, 'string', 'optional', null],
        ['password', 'password', 2, 'string', 'optional', null],
        ['totp_code', 'totpCode', 3, 'string', 'optional', null],
        ['client', 'client', 4, 'message', 'optional', ['message', ClientInfo::class]],
        ['add_account', 'addAccount', 5, 'bool', 'optional', null],
        ];
    }
}
