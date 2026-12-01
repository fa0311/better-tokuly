<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.SpaceParticipant`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SpaceParticipant extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.SpaceParticipant';

    public ?UserSummary $user = null;
    /** @var string|int|null SpaceRole name */
    public string|int|null $role = null;
    public ?\DateTimeImmutable $hand_raised_at = null;
    public ?bool $stage_invited = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?\DateTimeImmutable $left_at = null;
    /** @var string|int|null SpaceLeaveReason name */
    public string|int|null $leave_reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['role', 'role', 2, 'enum', 'optional', ['enum', SpaceRole::class]],
        ['hand_raised_at', 'handRaisedAt', 3, 'message', 'optional', 'timestamp'],
        ['stage_invited', 'stageInvited', 4, 'bool', 'optional', null],
        ['joined_at', 'joinedAt', 5, 'message', 'optional', 'timestamp'],
        ['left_at', 'leftAt', 6, 'message', 'optional', 'timestamp'],
        ['leave_reason', 'leaveReason', 7, 'enum', 'optional', ['enum', SpaceLeaveReason::class]],
        ];
    }
}
