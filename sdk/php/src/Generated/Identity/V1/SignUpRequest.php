<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.SignUpRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SignUpRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.SignUpRequest';

    public ?string $email = null;
    public ?string $password = null;
    public ?string $handle = null;
    public ?string $display_name = null;
    public ?string $birthdate = null;
    public ?ClientInfo $client = null;
    public ?string $invite_code = null;
    public ?bool $accept_terms = null;
    public ?bool $add_account = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['email', 'email', 1, 'string', 'optional', null],
        ['password', 'password', 2, 'string', 'optional', null],
        ['handle', 'handle', 3, 'string', 'optional', null],
        ['display_name', 'displayName', 4, 'string', 'optional', null],
        ['birthdate', 'birthdate', 5, 'string', 'optional', null],
        ['client', 'client', 6, 'message', 'optional', ['message', ClientInfo::class]],
        ['invite_code', 'inviteCode', 7, 'string', 'optional', null],
        ['accept_terms', 'acceptTerms', 8, 'bool', 'optional', null],
        ['add_account', 'addAccount', 9, 'bool', 'optional', null],
        ];
    }
}
