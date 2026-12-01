<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.CreateExamRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateExamRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.CreateExamRequest';

    public ?string $name = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?bool $show_on_profile = null;
    public ?string $memo = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['start_date', 'startDate', 2, 'string', 'optional', null],
        ['end_date', 'endDate', 3, 'string', 'optional', null],
        ['show_on_profile', 'showOnProfile', 4, 'bool', 'optional', null],
        ['memo', 'memo', 5, 'string', 'optional', null],
        ];
    }
}
