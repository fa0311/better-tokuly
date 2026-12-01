<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Timestamps;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.Assignment`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Assignment extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.Assignment';

    public ?string $id = null;
    public ?string $title = null;
    public ?Subject $subject = null;
    public ?\DateTimeImmutable $due_at = null;
    public ?bool $done = null;
    public ?\DateTimeImmutable $done_at = null;
    public ?string $memo = null;
    /** @var string|int|null AssignmentUrgency name */
    public string|int|null $urgency = null;
    public ?bool $remind = null;
    public ?Timestamps $timestamps = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['subject', 'subject', 3, 'message', 'optional', ['message', Subject::class]],
        ['due_at', 'dueAt', 4, 'message', 'optional', 'timestamp'],
        ['done', 'done', 5, 'bool', 'optional', null],
        ['done_at', 'doneAt', 6, 'message', 'optional', 'timestamp'],
        ['memo', 'memo', 7, 'string', 'optional', null],
        ['urgency', 'urgency', 8, 'enum', 'optional', ['enum', AssignmentUrgency::class]],
        ['remind', 'remind', 9, 'bool', 'optional', null],
        ['timestamps', 'timestamps', 10, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Timestamps::class]],
        ];
    }
}
