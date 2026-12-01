<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.SetPartyVideoRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetPartyVideoRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.SetPartyVideoRequest';

    public ?string $party_id = null;
    public ?string $video_id = null;
    public ?string $playlist_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['party_id', 'partyId', 1, 'string', 'optional', null],
        ['video_id', 'videoId', 2, 'string', 'optional', null],
        ['playlist_id', 'playlistId', 3, 'string', 'optional', null],
        ];
    }
}
