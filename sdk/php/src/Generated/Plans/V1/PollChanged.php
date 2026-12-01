<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PollChanged`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollChanged extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PollChanged';

    public ?string $poll_id = null;
    /** @var string|int|null PollStatus name */
    public string|int|null $status = null;
    /** @var list<PollSlotTally> */
    public array $tallies = [];
    public ?int $answered_count = null;
    public ?string $best_slot_id = null;
    public ?string $plan_id = null;
    public ?bool $deleted = null;
    public ?bool $details_changed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['poll_id', 'pollId', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', PollStatus::class]],
        ['tallies', 'tallies', 3, 'message', 'repeated', ['message', PollSlotTally::class]],
        ['answered_count', 'answeredCount', 4, 'int32', 'optional', null],
        ['best_slot_id', 'bestSlotId', 5, 'string', 'optional', null],
        ['plan_id', 'planId', 6, 'string', 'optional', null],
        ['deleted', 'deleted', 7, 'bool', 'optional', null],
        ['details_changed', 'detailsChanged', 8, 'bool', 'optional', null],
        ];
    }
}
