<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Poll`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Poll extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Poll';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?UserSummary $creator = null;
    public ?string $time_zone = null;
    /** @var list<PollSlot> */
    public array $slots = [];
    /** @var string|int|null PollStatus name */
    public string|int|null $status = null;
    public ?bool $open_to_friends = null;
    public ?\DateTimeImmutable $deadline = null;
    /** @var list<PollParticipant> */
    public array $participants = [];
    public ?int $participant_count = null;
    public ?int $answered_count = null;
    public ?string $best_slot_id = null;
    public ?string $final_slot_id = null;
    public ?string $plan_id = null;
    public ?bool $mine = null;
    public ?bool $answered_by_me = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['creator', 'creator', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['time_zone', 'timeZone', 6, 'string', 'optional', null],
        ['slots', 'slots', 7, 'message', 'repeated', ['message', PollSlot::class]],
        ['status', 'status', 8, 'enum', 'optional', ['enum', PollStatus::class]],
        ['open_to_friends', 'openToFriends', 9, 'bool', 'optional', null],
        ['deadline', 'deadline', 10, 'message', 'optional', 'timestamp'],
        ['participants', 'participants', 11, 'message', 'repeated', ['message', PollParticipant::class]],
        ['participant_count', 'participantCount', 12, 'int32', 'optional', null],
        ['answered_count', 'answeredCount', 13, 'int32', 'optional', null],
        ['best_slot_id', 'bestSlotId', 14, 'string', 'optional', null],
        ['final_slot_id', 'finalSlotId', 15, 'string', 'optional', null],
        ['plan_id', 'planId', 16, 'string', 'optional', null],
        ['mine', 'mine', 17, 'bool', 'optional', null],
        ['answered_by_me', 'answeredByMe', 18, 'bool', 'optional', null],
        ['created_at', 'createdAt', 19, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 20, 'message', 'optional', 'timestamp'],
        ];
    }
}
