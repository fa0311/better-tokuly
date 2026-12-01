<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.AnniversaryChanged`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AnniversaryChanged extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.AnniversaryChanged';

    public ?Anniversary $anniversary = null;
    public ?string $ended_anniversary_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['anniversary', 'anniversary', 1, 'message', 'optional', ['message', Anniversary::class]],
        ['ended_anniversary_id', 'endedAnniversaryId', 2, 'string', 'optional', null],
        ];
    }
}
