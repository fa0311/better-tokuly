<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.CreatePartyRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePartyRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.CreatePartyRequest';

    public ?string $video_id = null;
    public ?string $playlist_id = null;
    public ?bool $allow_guests = null;
    public ?float $position_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['video_id', 'videoId', 1, 'string', 'optional', null],
        ['playlist_id', 'playlistId', 2, 'string', 'optional', null],
        ['allow_guests', 'allowGuests', 3, 'bool', 'optional', null],
        ['position_seconds', 'positionSeconds', 4, 'double', 'optional', null],
        ];
    }
}
