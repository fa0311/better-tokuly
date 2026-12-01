<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.PutTimetableEntriesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PutTimetableEntriesRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.PutTimetableEntriesRequest';

    public ?string $term_id = null;
    /** @var list<TimetableEntryInput> */
    public array $entries = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['term_id', 'termId', 1, 'string', 'optional', null],
        ['entries', 'entries', 2, 'message', 'repeated', ['message', TimetableEntryInput::class]],
        ];
    }
}
