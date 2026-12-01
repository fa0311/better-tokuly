<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.ListChatReplayRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListChatReplayRequest extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.ListChatReplayRequest';

    public ?string $stream_id = null;
    public ?string $video_id = null;
    public string|int|null $from_offset_ms = null;
    public string|int|null $to_offset_ms = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream_id', 'streamId', 1, 'string', 'optional', null],
        ['video_id', 'videoId', 2, 'string', 'optional', null],
        ['from_offset_ms', 'fromOffsetMs', 3, 'int64', 'optional', null],
        ['to_offset_ms', 'toOffsetMs', 4, 'int64', 'optional', null],
        ];
    }
}
