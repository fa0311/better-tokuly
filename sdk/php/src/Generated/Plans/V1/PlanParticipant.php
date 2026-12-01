<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PlanParticipant`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlanParticipant extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PlanParticipant';

    public ?UserSummary $user = null;
    /** @var string|int|null PlanRole name */
    public string|int|null $role = null;
    /** @var string|int|null Rsvp name */
    public string|int|null $rsvp = null;
    public ?string $comment = null;
    public ?\DateTimeImmutable $responded_at = null;
    public ?string $invited_by_user_id = null;
    public ?int $waitlist_position = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['role', 'role', 2, 'enum', 'optional', ['enum', PlanRole::class]],
        ['rsvp', 'rsvp', 3, 'enum', 'optional', ['enum', Rsvp::class]],
        ['comment', 'comment', 4, 'string', 'optional', null],
        ['responded_at', 'respondedAt', 5, 'message', 'optional', 'timestamp'],
        ['invited_by_user_id', 'invitedByUserId', 6, 'string', 'optional', null],
        ['waitlist_position', 'waitlistPosition', 7, 'int32', 'optional', null],
        ];
    }
}
