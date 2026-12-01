<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.UpdatePollRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdatePollRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.UpdatePollRequest';

    public ?string $poll_id = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?bool $open_to_friends = null;
    public ?\DateTimeImmutable $deadline = null;
    public ?bool $clear_deadline = null;
    /** @var list<PollSlotInput> */
    public array $add_slots = [];
    /** @var list<string> */
    public array $remove_slot_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['poll_id', 'pollId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['open_to_friends', 'openToFriends', 4, 'bool', 'optional', null],
        ['deadline', 'deadline', 5, 'message', 'optional', 'timestamp'],
        ['clear_deadline', 'clearDeadline', 6, 'bool', 'optional', null],
        ['add_slots', 'addSlots', 7, 'message', 'repeated', ['message', PollSlotInput::class]],
        ['remove_slot_ids', 'removeSlotIds', 8, 'string', 'repeated', null],
        ];
    }
}
