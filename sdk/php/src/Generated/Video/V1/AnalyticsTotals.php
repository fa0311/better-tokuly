<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.AnalyticsTotals`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AnalyticsTotals extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.AnalyticsTotals';

    public string|int|null $views = null;
    public string|int|null $unique_viewers = null;
    public ?float $watch_time_seconds = null;
    public ?float $average_view_duration_seconds = null;
    public string|int|null $subscribers_gained = null;
    public string|int|null $subscribers_lost = null;
    public string|int|null $likes = null;
    public string|int|null $dislikes = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['views', 'views', 1, 'int64', 'optional', null],
        ['unique_viewers', 'uniqueViewers', 2, 'int64', 'optional', null],
        ['watch_time_seconds', 'watchTimeSeconds', 3, 'double', 'optional', null],
        ['average_view_duration_seconds', 'averageViewDurationSeconds', 4, 'double', 'optional', null],
        ['subscribers_gained', 'subscribersGained', 5, 'int64', 'optional', null],
        ['subscribers_lost', 'subscribersLost', 6, 'int64', 'optional', null],
        ['likes', 'likes', 7, 'int64', 'optional', null],
        ['dislikes', 'dislikes', 8, 'int64', 'optional', null],
        ];
    }
}
