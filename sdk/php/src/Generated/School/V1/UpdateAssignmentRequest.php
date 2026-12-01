<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.UpdateAssignmentRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateAssignmentRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.UpdateAssignmentRequest';

    public ?string $assignment_id = null;
    public ?string $title = null;
    public ?string $subject_id = null;
    public ?\DateTimeImmutable $due_at = null;
    public ?string $memo = null;
    public ?bool $done = null;
    public ?bool $remind = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['assignment_id', 'assignmentId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['subject_id', 'subjectId', 3, 'string', 'optional', null],
        ['due_at', 'dueAt', 4, 'message', 'optional', 'timestamp'],
        ['memo', 'memo', 5, 'string', 'optional', null],
        ['done', 'done', 6, 'bool', 'optional', null],
        ['remind', 'remind', 7, 'bool', 'optional', null],
        ];
    }
}
