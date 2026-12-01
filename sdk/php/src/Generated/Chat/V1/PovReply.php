<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.PovReply`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PovReply extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.PovReply';

    public ?string $request_id = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?bool $saved = null;
    public ?bool $expired = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['request_id', 'requestId', 1, 'string', 'optional', null],
        ['expires_at', 'expiresAt', 2, 'message', 'optional', 'timestamp'],
        ['saved', 'saved', 3, 'bool', 'optional', null],
        ['expired', 'expired', 4, 'bool', 'optional', null],
        ];
    }
}
