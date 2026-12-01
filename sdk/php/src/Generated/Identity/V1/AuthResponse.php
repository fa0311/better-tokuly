<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.AuthResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AuthResponse extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.AuthResponse';

    public ?string $access_token = null;
    public ?string $refresh_token = null;
    public ?\DateTimeImmutable $access_token_expires_at = null;
    public ?Me $me = null;
    public ?bool $mfa_required = null;
    public ?string $session_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['access_token', 'accessToken', 1, 'string', 'optional', null],
        ['refresh_token', 'refreshToken', 2, 'string', 'optional', null],
        ['access_token_expires_at', 'accessTokenExpiresAt', 3, 'message', 'optional', 'timestamp'],
        ['me', 'me', 4, 'message', 'optional', ['message', Me::class]],
        ['mfa_required', 'mfaRequired', 5, 'bool', 'optional', null],
        ['session_id', 'sessionId', 6, 'string', 'optional', null],
        ];
    }
}
