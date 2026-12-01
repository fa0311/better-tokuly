<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Timestamps;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.Exam`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Exam extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.Exam';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    /** @var string|int|null ExamStatus name */
    public string|int|null $status = null;
    public ?int $days_until_start = null;
    public ?int $days_left = null;
    public ?bool $show_on_profile = null;
    public ?string $memo = null;
    /** @var list<ExamSubject> */
    public array $subjects = [];
    public ?Timestamps $timestamps = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['start_date', 'startDate', 3, 'string', 'optional', null],
        ['end_date', 'endDate', 4, 'string', 'optional', null],
        ['status', 'status', 5, 'enum', 'optional', ['enum', ExamStatus::class]],
        ['days_until_start', 'daysUntilStart', 6, 'int32', 'optional', null],
        ['days_left', 'daysLeft', 7, 'int32', 'optional', null],
        ['show_on_profile', 'showOnProfile', 8, 'bool', 'optional', null],
        ['memo', 'memo', 9, 'string', 'optional', null],
        ['subjects', 'subjects', 10, 'message', 'repeated', ['message', ExamSubject::class]],
        ['timestamps', 'timestamps', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Timestamps::class]],
        ];
    }
}
