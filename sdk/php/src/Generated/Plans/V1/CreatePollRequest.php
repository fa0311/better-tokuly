<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.CreatePollRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreatePollRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.CreatePollRequest';

    public ?string $title = null;
    public ?string $description = null;
    /** @var list<PollSlotInput> */
    public array $slots = [];
    /** @var list<string> */
    public array $invitee_ids = [];
    public ?bool $open_to_friends = null;
    public ?\DateTimeImmutable $deadline = null;
    public ?string $time_zone = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['slots', 'slots', 3, 'message', 'repeated', ['message', PollSlotInput::class]],
        ['invitee_ids', 'inviteeIds', 4, 'string', 'repeated', null],
        ['open_to_friends', 'openToFriends', 5, 'bool', 'optional', null],
        ['deadline', 'deadline', 6, 'message', 'optional', 'timestamp'],
        ['time_zone', 'timeZone', 7, 'string', 'optional', null],
        ];
    }
}
