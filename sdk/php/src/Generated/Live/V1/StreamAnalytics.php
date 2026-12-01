<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.StreamAnalytics`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StreamAnalytics extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.StreamAnalytics';

    public ?StreamReport $report = null;
    public string|int|null $unique_viewers = null;
    public string|int|null $watch_seconds = null;
    public ?float $average_watch_seconds = null;
    public string|int|null $unique_chatters = null;
    /** @var list<ViewerSample> */
    public array $viewer_samples = [];
    /** @var list<Supporter> */
    public array $top_supporters = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['report', 'report', 1, 'message', 'optional', ['message', StreamReport::class]],
        ['unique_viewers', 'uniqueViewers', 2, 'int64', 'optional', null],
        ['watch_seconds', 'watchSeconds', 3, 'int64', 'optional', null],
        ['average_watch_seconds', 'averageWatchSeconds', 4, 'double', 'optional', null],
        ['unique_chatters', 'uniqueChatters', 5, 'int64', 'optional', null],
        ['viewer_samples', 'viewerSamples', 6, 'message', 'repeated', ['message', ViewerSample::class]],
        ['top_supporters', 'topSupporters', 7, 'message', 'repeated', ['message', Supporter::class]],
        ];
    }
}
