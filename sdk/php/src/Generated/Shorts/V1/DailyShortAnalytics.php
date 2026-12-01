<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.DailyShortAnalytics`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DailyShortAnalytics extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.DailyShortAnalytics';

    public ?string $date = null;
    public string|int|null $views = null;
    public string|int|null $unique_viewers = null;
    public ?float $average_watch_ratio = null;
    public string|int|null $loops = null;
    public string|int|null $likes = null;
    public string|int|null $comments = null;
    public string|int|null $shares = null;
    public string|int|null $saves = null;
    public string|int|null $followers_gained = null;
    public ?float $watch_time_seconds = null;
    public string|int|null $plays = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['views', 'views', 2, 'int64', 'optional', null],
        ['unique_viewers', 'uniqueViewers', 3, 'int64', 'optional', null],
        ['average_watch_ratio', 'averageWatchRatio', 4, 'double', 'optional', null],
        ['loops', 'loops', 5, 'int64', 'optional', null],
        ['likes', 'likes', 6, 'int64', 'optional', null],
        ['comments', 'comments', 7, 'int64', 'optional', null],
        ['shares', 'shares', 8, 'int64', 'optional', null],
        ['saves', 'saves', 9, 'int64', 'optional', null],
        ['followers_gained', 'followersGained', 10, 'int64', 'optional', null],
        ['watch_time_seconds', 'watchTimeSeconds', 11, 'double', 'optional', null],
        ['plays', 'plays', 12, 'int64', 'optional', null],
        ];
    }
}
