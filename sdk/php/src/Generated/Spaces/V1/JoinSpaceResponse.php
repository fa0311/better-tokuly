<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.JoinSpaceResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class JoinSpaceResponse extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.JoinSpaceResponse';

    public ?Space $space = null;
    public ?AudioCredentials $credentials = null;
    public ?SpaceParticipant $me = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['space', 'space', 1, 'message', 'optional', ['message', Space::class]],
        ['credentials', 'credentials', 2, 'message', 'optional', ['message', AudioCredentials::class]],
        ['me', 'me', 3, 'message', 'optional', ['message', SpaceParticipant::class]],
        ];
    }
}
