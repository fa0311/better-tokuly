<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.CallSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CallSummary extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.CallSummary';

    public ?string $call_id = null;
    public ?bool $video = null;
    /** @var string|int|null CallState name */
    public string|int|null $state = null;
    /** @var string|int|null CallEndReason name */
    public string|int|null $end_reason = null;
    public ?int $duration_seconds = null;
    public ?string $started_by_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['call_id', 'callId', 1, 'string', 'optional', null],
        ['video', 'video', 2, 'bool', 'optional', null],
        ['state', 'state', 3, 'enum', 'optional', ['enum', CallState::class]],
        ['end_reason', 'endReason', 4, 'enum', 'optional', ['enum', CallEndReason::class]],
        ['duration_seconds', 'durationSeconds', 5, 'int32', 'optional', null],
        ['started_by_id', 'startedById', 6, 'string', 'optional', null],
        ];
    }
}
