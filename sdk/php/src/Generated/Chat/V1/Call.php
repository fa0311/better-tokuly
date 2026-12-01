<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.Call`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Call extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.Call';

    public ?string $id = null;
    public ?string $conversation_id = null;
    public ?UserSummary $started_by = null;
    public ?bool $video = null;
    /** @var string|int|null CallState name */
    public string|int|null $state = null;
    /** @var string|int|null CallEndReason name */
    public string|int|null $end_reason = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $answered_at = null;
    public ?\DateTimeImmutable $ended_at = null;
    public ?int $duration_seconds = null;
    public ?\DateTimeImmutable $ring_expires_at = null;
    /** @var list<CallParticipant> */
    public array $participants = [];
    public ?string $message_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['conversation_id', 'conversationId', 2, 'string', 'optional', null],
        ['started_by', 'startedBy', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['video', 'video', 4, 'bool', 'optional', null],
        ['state', 'state', 5, 'enum', 'optional', ['enum', CallState::class]],
        ['end_reason', 'endReason', 6, 'enum', 'optional', ['enum', CallEndReason::class]],
        ['started_at', 'startedAt', 7, 'message', 'optional', 'timestamp'],
        ['answered_at', 'answeredAt', 8, 'message', 'optional', 'timestamp'],
        ['ended_at', 'endedAt', 9, 'message', 'optional', 'timestamp'],
        ['duration_seconds', 'durationSeconds', 10, 'int32', 'optional', null],
        ['ring_expires_at', 'ringExpiresAt', 11, 'message', 'optional', 'timestamp'],
        ['participants', 'participants', 12, 'message', 'repeated', ['message', CallParticipant::class]],
        ['message_id', 'messageId', 13, 'string', 'optional', null],
        ];
    }
}
