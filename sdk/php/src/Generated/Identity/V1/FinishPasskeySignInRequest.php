<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.FinishPasskeySignInRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FinishPasskeySignInRequest extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.FinishPasskeySignInRequest';

    public ?string $challenge_id = null;
    public ?string $credential_json = null;
    public ?ClientInfo $client = null;
    public ?bool $add_account = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['challenge_id', 'challengeId', 1, 'string', 'optional', null],
        ['credential_json', 'credentialJson', 2, 'string', 'optional', null],
        ['client', 'client', 3, 'message', 'optional', ['message', ClientInfo::class]],
        ['add_account', 'addAccount', 4, 'bool', 'optional', null],
        ];
    }
}
