<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ReportWatchingResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReportWatchingResponse extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ReportWatchingResponse';

    public string|int|null $viewer_count = null;
    public string|int|null $like_count = null;
    /** @var string|int|null StreamStatus name */
    public string|int|null $status = null;
    public ?int $report_interval_seconds = null;
    public ?Playback $playback = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['viewer_count', 'viewerCount', 1, 'int64', 'optional', null],
        ['like_count', 'likeCount', 2, 'int64', 'optional', null],
        ['status', 'status', 3, 'enum', 'optional', ['enum', StreamStatus::class]],
        ['report_interval_seconds', 'reportIntervalSeconds', 4, 'int32', 'optional', null],
        ['playback', 'playback', 5, 'message', 'optional', ['message', Playback::class]],
        ];
    }
}
