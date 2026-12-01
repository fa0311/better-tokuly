<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.PutExamSubjectRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PutExamSubjectRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.PutExamSubjectRequest';

    public ?string $exam_id = null;
    public ?string $exam_subject_id = null;
    public ?string $subject_id = null;
    public ?string $date = null;
    public ?int $period = null;
    public ?string $scope = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['exam_id', 'examId', 1, 'string', 'optional', null],
        ['exam_subject_id', 'examSubjectId', 2, 'string', 'optional', null],
        ['subject_id', 'subjectId', 3, 'string', 'optional', null],
        ['date', 'date', 4, 'string', 'optional', null],
        ['period', 'period', 5, 'int32', 'optional', null],
        ['scope', 'scope', 6, 'string', 'optional', null],
        ];
    }
}
