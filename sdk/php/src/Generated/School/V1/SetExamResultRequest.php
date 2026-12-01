<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.SetExamResultRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetExamResultRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.SetExamResultRequest';

    public ?string $exam_subject_id = null;
    public ?ExamResult $result = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['exam_subject_id', 'examSubjectId', 1, 'string', 'optional', null],
        ['result', 'result', 2, 'message', 'optional', ['message', ExamResult::class]],
        ];
    }
}
