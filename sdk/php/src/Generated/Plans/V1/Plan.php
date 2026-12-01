<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Plan`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Plan extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Plan';

    public ?string $id = null;
    public ?string $title = null;
    public ?string $emoji = null;
    public ?string $description = null;
    public ?PlanTime $time = null;
    public ?PlanPlace $place = null;
    /** @var string|int|null PlanStatus name */
    public string|int|null $status = null;
    public ?string $host_user_id = null;
    public ?bool $guests_can_invite = null;
    public ?int $capacity = null;
    public ?bool $remind_day_before = null;
    public ?int $remind_minutes_before = null;
    public ?string $currency = null;
    public ?PlanCounts $counts = null;
    /** @var list<PlanParticipant> */
    public array $participants = [];
    /** @var string|int|null PlanRole name */
    public string|int|null $my_role = null;
    /** @var string|int|null Rsvp name */
    public string|int|null $my_rsvp = null;
    /** @var list<ChecklistItem> */
    public array $checklist = [];
    public ?int $checklist_count = null;
    public ?int $checklist_done_count = null;
    public ?int $expense_count = null;
    public ?int $comment_count = null;
    public ?string $poll_id = null;
    public ?string $cancel_reason = null;
    public ?\DateTimeImmutable $cancelled_at = null;
    public ?bool $over = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['emoji', 'emoji', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['time', 'time', 5, 'message', 'optional', ['message', PlanTime::class]],
        ['place', 'place', 6, 'message', 'optional', ['message', PlanPlace::class]],
        ['status', 'status', 7, 'enum', 'optional', ['enum', PlanStatus::class]],
        ['host_user_id', 'hostUserId', 8, 'string', 'optional', null],
        ['guests_can_invite', 'guestsCanInvite', 9, 'bool', 'optional', null],
        ['capacity', 'capacity', 10, 'int32', 'optional', null],
        ['remind_day_before', 'remindDayBefore', 11, 'bool', 'optional', null],
        ['remind_minutes_before', 'remindMinutesBefore', 12, 'int32', 'optional', null],
        ['currency', 'currency', 13, 'string', 'optional', null],
        ['counts', 'counts', 14, 'message', 'optional', ['message', PlanCounts::class]],
        ['participants', 'participants', 15, 'message', 'repeated', ['message', PlanParticipant::class]],
        ['my_role', 'myRole', 16, 'enum', 'optional', ['enum', PlanRole::class]],
        ['my_rsvp', 'myRsvp', 17, 'enum', 'optional', ['enum', Rsvp::class]],
        ['checklist', 'checklist', 18, 'message', 'repeated', ['message', ChecklistItem::class]],
        ['checklist_count', 'checklistCount', 19, 'int32', 'optional', null],
        ['checklist_done_count', 'checklistDoneCount', 20, 'int32', 'optional', null],
        ['expense_count', 'expenseCount', 21, 'int32', 'optional', null],
        ['comment_count', 'commentCount', 22, 'int32', 'optional', null],
        ['poll_id', 'pollId', 23, 'string', 'optional', null],
        ['cancel_reason', 'cancelReason', 24, 'string', 'optional', null],
        ['cancelled_at', 'cancelledAt', 25, 'message', 'optional', 'timestamp'],
        ['over', 'over', 26, 'bool', 'optional', null],
        ['created_at', 'createdAt', 27, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 28, 'message', 'optional', 'timestamp'],
        ];
    }
}
