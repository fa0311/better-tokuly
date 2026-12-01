<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.RsvpRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RsvpRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.RsvpRequest';

    public ?string $event_id = null;
    /** @var string|int|null RsvpAnswer name */
    public string|int|null $answer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['event_id', 'eventId', 1, 'string', 'optional', null],
        ['answer', 'answer', 2, 'enum', 'optional', ['enum', RsvpAnswer::class]],
        ];
    }
}
