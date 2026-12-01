<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.JoinPartyRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class JoinPartyRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.JoinPartyRequest';

    public ?string $code = null;
    public ?string $guest_name = null;
    public ?string $guest_token = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['code', 'code', 1, 'string', 'optional', null],
        ['guest_name', 'guestName', 2, 'string', 'optional', null],
        ['guest_token', 'guestToken', 3, 'string', 'optional', null],
        ];
    }
}
