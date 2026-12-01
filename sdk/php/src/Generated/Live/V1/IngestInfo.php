<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.IngestInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class IngestInfo extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.IngestInfo';

    public ?string $stream_name = null;
    public ?string $stream_key = null;
    public ?string $rtmp_server_url = null;
    public ?string $rtmp_stream_key = null;
    public ?string $rtmp_url = null;
    public ?string $srt_url = null;
    public ?string $whip_url = null;
    public ?string $whip_bearer_token = null;
    public ?\DateTimeImmutable $key_rotated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream_name', 'streamName', 1, 'string', 'optional', null],
        ['stream_key', 'streamKey', 2, 'string', 'optional', null],
        ['rtmp_server_url', 'rtmpServerUrl', 3, 'string', 'optional', null],
        ['rtmp_stream_key', 'rtmpStreamKey', 4, 'string', 'optional', null],
        ['rtmp_url', 'rtmpUrl', 5, 'string', 'optional', null],
        ['srt_url', 'srtUrl', 6, 'string', 'optional', null],
        ['whip_url', 'whipUrl', 7, 'string', 'optional', null],
        ['whip_bearer_token', 'whipBearerToken', 8, 'string', 'optional', null],
        ['key_rotated_at', 'keyRotatedAt', 9, 'message', 'optional', 'timestamp'],
        ];
    }
}
