<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.SetResponsePublishedRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetResponsePublishedRequest extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.SetResponsePublishedRequest';

    public ?string $response_id = null;
    public ?bool $published = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['response_id', 'responseId', 1, 'string', 'optional', null],
        ['published', 'published', 2, 'bool', 'optional', null],
        ];
    }
}
