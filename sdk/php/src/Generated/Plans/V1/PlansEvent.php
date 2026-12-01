<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PlansEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PlansEvent extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PlansEvent';

    public ?FreeStatusChanged $free_status_changed = null;
    public ?FreeAnswer $free_answer = null;
    public ?PlanChanged $plan_changed = null;
    public ?PlanRsvpChanged $plan_rsvp_changed = null;
    public ?ChecklistChanged $checklist_changed = null;
    public ?ExpensesChanged $expenses_changed = null;
    public ?PollChanged $poll_changed = null;
    public ?AnniversaryChanged $anniversary_changed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['free_status_changed', 'freeStatusChanged', 1, 'message', 'optional', ['message', FreeStatusChanged::class]],
        ['free_answer', 'freeAnswer', 2, 'message', 'optional', ['message', FreeAnswer::class]],
        ['plan_changed', 'planChanged', 3, 'message', 'optional', ['message', PlanChanged::class]],
        ['plan_rsvp_changed', 'planRsvpChanged', 4, 'message', 'optional', ['message', PlanRsvpChanged::class]],
        ['checklist_changed', 'checklistChanged', 5, 'message', 'optional', ['message', ChecklistChanged::class]],
        ['expenses_changed', 'expensesChanged', 6, 'message', 'optional', ['message', ExpensesChanged::class]],
        ['poll_changed', 'pollChanged', 7, 'message', 'optional', ['message', PollChanged::class]],
        ['anniversary_changed', 'anniversaryChanged', 8, 'message', 'optional', ['message', AnniversaryChanged::class]],
        ];
    }
}
