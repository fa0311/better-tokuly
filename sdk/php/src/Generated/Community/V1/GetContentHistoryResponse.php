<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.GetContentHistoryResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetContentHistoryResponse extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.GetContentHistoryResponse';

    public ?Thread $thread = null;
    public ?Reply $reply = null;
    public ?CalendarEvent $event = null;
    public ?\DateTimeImmutable $removed_at = null;
    /** @var list<ContentRevision> */
    public array $revisions = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['thread', 'thread', 1, 'message', 'optional', ['message', Thread::class]],
        ['reply', 'reply', 2, 'message', 'optional', ['message', Reply::class]],
        ['event', 'event', 3, 'message', 'optional', ['message', CalendarEvent::class]],
        ['removed_at', 'removedAt', 4, 'message', 'optional', 'timestamp'],
        ['revisions', 'revisions', 5, 'message', 'repeated', ['message', ContentRevision::class]],
        ];
    }
}
