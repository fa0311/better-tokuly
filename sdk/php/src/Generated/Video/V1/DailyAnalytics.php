<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.DailyAnalytics`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class DailyAnalytics extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.DailyAnalytics';

    public ?string $date = null;
    public string|int|null $views = null;
    public string|int|null $unique_viewers = null;
    public ?float $watch_time_seconds = null;
    public string|int|null $subscribers_gained = null;
    public string|int|null $subscribers_lost = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['views', 'views', 2, 'int64', 'optional', null],
        ['unique_viewers', 'uniqueViewers', 3, 'int64', 'optional', null],
        ['watch_time_seconds', 'watchTimeSeconds', 4, 'double', 'optional', null],
        ['subscribers_gained', 'subscribersGained', 5, 'int64', 'optional', null],
        ['subscribers_lost', 'subscribersLost', 6, 'int64', 'optional', null],
        ];
    }
}
