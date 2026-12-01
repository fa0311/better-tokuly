<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.GetRealtimeAnalyticsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetRealtimeAnalyticsResponse extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.GetRealtimeAnalyticsResponse';

    /** @var list<string|int> */
    public array $views_per_hour = [];
    /** @var list<string|int> */
    public array $views_per_minute = [];
    public string|int|null $views_last_48_hours = null;
    public string|int|null $views_last_60_minutes = null;
    /** @var list<VideoStats> */
    public array $top_videos = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['views_per_hour', 'viewsPerHour', 1, 'int64', 'repeated', null],
        ['views_per_minute', 'viewsPerMinute', 2, 'int64', 'repeated', null],
        ['views_last_48_hours', 'viewsLast48Hours', 3, 'int64', 'optional', null],
        ['views_last_60_minutes', 'viewsLast60Minutes', 4, 'int64', 'optional', null],
        ['top_videos', 'topVideos', 5, 'message', 'repeated', ['message', VideoStats::class]],
        ];
    }
}
