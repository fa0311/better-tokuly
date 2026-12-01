<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.GetChannelShortsAnalyticsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetChannelShortsAnalyticsResponse extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.GetChannelShortsAnalyticsResponse';

    public ?ShortAnalyticsTotals $totals = null;
    /** @var list<DailyShortAnalytics> */
    public array $daily = [];
    /** @var list<PlaybackSourceStats> */
    public array $traffic_sources = [];
    /** @var list<ShortStats> */
    public array $top_shorts = [];
    public string|int|null $short_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['totals', 'totals', 1, 'message', 'optional', ['message', ShortAnalyticsTotals::class]],
        ['daily', 'daily', 2, 'message', 'repeated', ['message', DailyShortAnalytics::class]],
        ['traffic_sources', 'trafficSources', 3, 'message', 'repeated', ['message', PlaybackSourceStats::class]],
        ['top_shorts', 'topShorts', 4, 'message', 'repeated', ['message', ShortStats::class]],
        ['short_count', 'shortCount', 5, 'int64', 'optional', null],
        ];
    }
}
