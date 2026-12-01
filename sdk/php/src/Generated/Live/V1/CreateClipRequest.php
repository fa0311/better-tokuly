<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.CreateClipRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateClipRequest extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.CreateClipRequest';

    public ?string $stream_id = null;
    public ?string $video_id = null;
    public ?string $title = null;
    public ?float $start_seconds = null;
    public ?float $duration_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream_id', 'streamId', 1, 'string', 'optional', null],
        ['video_id', 'videoId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['start_seconds', 'startSeconds', 4, 'double', 'optional', null],
        ['duration_seconds', 'durationSeconds', 5, 'double', 'optional', null],
        ];
    }
}
