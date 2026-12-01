<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.GetNoteAnalyticsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetNoteAnalyticsResponse extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.GetNoteAnalyticsResponse';

    public ?NoteCounters $counters = null;
    public string|int|null $impressions = null;
    public string|int|null $engagements = null;
    public ?float $engagement_rate = null;
    /** @var list<HourlyCount> */
    public array $impressions_by_hour = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['counters', 'counters', 1, 'message', 'optional', ['message', NoteCounters::class]],
        ['impressions', 'impressions', 2, 'int64', 'optional', null],
        ['engagements', 'engagements', 3, 'int64', 'optional', null],
        ['engagement_rate', 'engagementRate', 4, 'double', 'optional', null],
        ['impressions_by_hour', 'impressionsByHour', 5, 'message', 'repeated', ['message', HourlyCount::class]],
        ];
    }
}
