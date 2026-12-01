<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.LogStudySessionRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LogStudySessionRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.LogStudySessionRequest';

    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    public ?string $subject_id = null;
    public ?string $memo = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['started_at', 'startedAt', 1, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 2, 'message', 'optional', 'timestamp'],
        ['subject_id', 'subjectId', 3, 'string', 'optional', null],
        ['memo', 'memo', 4, 'string', 'optional', null],
        ];
    }
}
