<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.PartyMemberLeft`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PartyMemberLeft extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.PartyMemberLeft';

    public ?string $member_id = null;
    /** @var string|int|null PartyLeaveReason name */
    public string|int|null $reason = null;
    public ?int $member_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['member_id', 'memberId', 1, 'string', 'optional', null],
        ['reason', 'reason', 2, 'enum', 'optional', ['enum', PartyLeaveReason::class]],
        ['member_count', 'memberCount', 3, 'int32', 'optional', null],
        ];
    }
}
