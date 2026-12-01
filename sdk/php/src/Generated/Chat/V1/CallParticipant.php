<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.CallParticipant`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CallParticipant extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.CallParticipant';

    public ?UserSummary $user = null;
    /** @var string|int|null CallParticipantState name */
    public string|int|null $state = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?\DateTimeImmutable $left_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['state', 'state', 2, 'enum', 'optional', ['enum', CallParticipantState::class]],
        ['joined_at', 'joinedAt', 3, 'message', 'optional', 'timestamp'],
        ['left_at', 'leftAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
