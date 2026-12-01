<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.ExamResult`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ExamResult extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.ExamResult';

    public ?int $score = null;
    public ?int $max_score = null;
    public ?float $average = null;
    public ?int $rank = null;
    public ?string $memo = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['score', 'score', 1, 'int32', 'optional', null],
        ['max_score', 'maxScore', 2, 'int32', 'optional', null],
        ['average', 'average', 3, 'double', 'optional', null],
        ['rank', 'rank', 4, 'int32', 'optional', null],
        ['memo', 'memo', 5, 'string', 'optional', null],
        ];
    }
}
