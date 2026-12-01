<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.StartPlaybackResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StartPlaybackResponse extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.StartPlaybackResponse';

    public ?string $session_id = null;
    public ?float $resume_position_seconds = null;
    public ?float $min_view_seconds = null;
    public ?int $report_interval_seconds = null;
    public string|int|null $view_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['session_id', 'sessionId', 1, 'string', 'optional', null],
        ['resume_position_seconds', 'resumePositionSeconds', 2, 'double', 'optional', null],
        ['min_view_seconds', 'minViewSeconds', 3, 'double', 'optional', null],
        ['report_interval_seconds', 'reportIntervalSeconds', 4, 'int32', 'optional', null],
        ['view_count', 'viewCount', 5, 'int64', 'optional', null],
        ];
    }
}
