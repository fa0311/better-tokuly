<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.AudioCredentials`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AudioCredentials extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.AudioCredentials';

    public ?string $url = null;
    public ?string $room = null;
    public ?string $token = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?bool $can_publish = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['url', 'url', 1, 'string', 'optional', null],
        ['room', 'room', 2, 'string', 'optional', null],
        ['token', 'token', 3, 'string', 'optional', null],
        ['expires_at', 'expiresAt', 4, 'message', 'optional', 'timestamp'],
        ['can_publish', 'canPublish', 5, 'bool', 'optional', null],
        ];
    }
}
