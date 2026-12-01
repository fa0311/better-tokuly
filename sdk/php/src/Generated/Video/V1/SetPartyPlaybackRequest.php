<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.SetPartyPlaybackRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetPartyPlaybackRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.SetPartyPlaybackRequest';

    public ?string $party_id = null;
    public ?bool $playing = null;
    public ?float $position_seconds = null;
    public ?float $rate = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['party_id', 'partyId', 1, 'string', 'optional', null],
        ['playing', 'playing', 2, 'bool', 'optional', null],
        ['position_seconds', 'positionSeconds', 3, 'double', 'optional', null],
        ['rate', 'rate', 4, 'double', 'optional', null],
        ];
    }
}
