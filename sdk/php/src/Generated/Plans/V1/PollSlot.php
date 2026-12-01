<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.PollSlot`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollSlot extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.PollSlot';

    public ?string $id = null;
    public ?\DateTimeImmutable $start_at = null;
    public ?string $date = null;
    public ?\DateTimeImmutable $end_at = null;
    public ?int $yes_count = null;
    public ?int $maybe_count = null;
    public ?int $no_count = null;
    /** @var string|int|null PollAnswer name */
    public string|int|null $my_answer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['start_at', 'startAt', 2, 'message', 'optional', 'timestamp'],
        ['date', 'date', 3, 'string', 'optional', null],
        ['end_at', 'endAt', 4, 'message', 'optional', 'timestamp'],
        ['yes_count', 'yesCount', 5, 'int32', 'optional', null],
        ['maybe_count', 'maybeCount', 6, 'int32', 'optional', null],
        ['no_count', 'noCount', 7, 'int32', 'optional', null],
        ['my_answer', 'myAnswer', 8, 'enum', 'optional', ['enum', PollAnswer::class]],
        ];
    }
}
