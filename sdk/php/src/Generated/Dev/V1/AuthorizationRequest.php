<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.AuthorizationRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AuthorizationRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.AuthorizationRequest';

    public ?string $client_id = null;
    public ?string $redirect_uri = null;
    public ?string $response_type = null;
    public ?string $scope = null;
    public ?string $state = null;
    public ?string $code_challenge = null;
    public ?string $code_challenge_method = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['client_id', 'clientId', 1, 'string', 'optional', null],
        ['redirect_uri', 'redirectUri', 2, 'string', 'optional', null],
        ['response_type', 'responseType', 3, 'string', 'optional', null],
        ['scope', 'scope', 4, 'string', 'optional', null],
        ['state', 'state', 5, 'string', 'optional', null],
        ['code_challenge', 'codeChallenge', 6, 'string', 'optional', null],
        ['code_challenge_method', 'codeChallengeMethod', 7, 'string', 'optional', null],
        ];
    }
}
