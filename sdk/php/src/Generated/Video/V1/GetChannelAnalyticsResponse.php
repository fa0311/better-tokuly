<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.GetChannelAnalyticsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetChannelAnalyticsResponse extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.GetChannelAnalyticsResponse';

    public ?AnalyticsTotals $totals = null;
    /** @var list<DailyAnalytics> */
    public array $daily = [];
    /** @var list<TrafficSourceStats> */
    public array $traffic_sources = [];
    /** @var list<VideoStats> */
    public array $top_videos = [];
    public string|int|null $subscriber_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['totals', 'totals', 1, 'message', 'optional', ['message', AnalyticsTotals::class]],
        ['daily', 'daily', 2, 'message', 'repeated', ['message', DailyAnalytics::class]],
        ['traffic_sources', 'trafficSources', 3, 'message', 'repeated', ['message', TrafficSourceStats::class]],
        ['top_videos', 'topVideos', 4, 'message', 'repeated', ['message', VideoStats::class]],
        ['subscriber_count', 'subscriberCount', 5, 'int64', 'optional', null],
        ];
    }
}
