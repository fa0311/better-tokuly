<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CopyFriendTimetableResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CopyFriendTimetableResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CopyFriendTimetableResponse';

    public ?Term $term = null;
    /** @var list<TimetableEntry> */
    public array $entries = [];
    public ?int $copied_entry_count = null;
    public ?int $skipped_entry_count = null;
    public ?int $created_subject_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['term', 'term', 1, 'message', 'optional', ['message', Term::class]],
        ['entries', 'entries', 2, 'message', 'repeated', ['message', TimetableEntry::class]],
        ['copied_entry_count', 'copiedEntryCount', 3, 'int32', 'optional', null],
        ['skipped_entry_count', 'skippedEntryCount', 4, 'int32', 'optional', null],
        ['created_subject_count', 'createdSubjectCount', 5, 'int32', 'optional', null],
        ];
    }
}
