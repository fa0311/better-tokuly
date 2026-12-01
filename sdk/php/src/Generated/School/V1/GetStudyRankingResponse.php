<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.GetStudyRankingResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetStudyRankingResponse extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.GetStudyRankingResponse';

    public ?bool $joined = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    /** @var list<RankingEntry> */
    public array $entries = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['joined', 'joined', 1, 'bool', 'optional', null],
        ['start_date', 'startDate', 2, 'string', 'optional', null],
        ['end_date', 'endDate', 3, 'string', 'optional', null],
        ['entries', 'entries', 4, 'message', 'repeated', ['message', RankingEntry::class]],
        ];
    }
}
