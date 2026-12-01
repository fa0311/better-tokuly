<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PartyPlayback`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PartyPlayback extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PartyPlayback';

    public ?bool $playing = null;
    public ?float $position_seconds = null;
    public ?float $rate = null;
    public ?\DateTimeImmutable $updated_at = null;
    public string|int|null $sequence = null;
    public ?string $changed_by_member_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['playing', 'playing', 1, 'bool', 'optional', null],
        ['position_seconds', 'positionSeconds', 2, 'double', 'optional', null],
        ['rate', 'rate', 3, 'double', 'optional', null],
        ['updated_at', 'updatedAt', 4, 'message', 'optional', 'timestamp'],
        ['sequence', 'sequence', 5, 'int64', 'optional', null],
        ['changed_by_member_id', 'changedByMemberId', 6, 'string', 'optional', null],
        ];
    }
}
