<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.HangoutMember`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class HangoutMember extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.HangoutMember';

    public ?UserSummary $user = null;
    /** @var string|int|null HangoutMemberState name */
    public string|int|null $state = null;
    public ?bool $owner = null;
    public ?bool $inside = null;
    public ?\DateTimeImmutable $inside_since = null;
    public ?string $invited_by_id = null;
    public ?\DateTimeImmutable $joined_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['state', 'state', 2, 'enum', 'optional', ['enum', HangoutMemberState::class]],
        ['owner', 'owner', 3, 'bool', 'optional', null],
        ['inside', 'inside', 4, 'bool', 'optional', null],
        ['inside_since', 'insideSince', 5, 'message', 'optional', 'timestamp'],
        ['invited_by_id', 'invitedById', 6, 'string', 'optional', null],
        ['joined_at', 'joinedAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
