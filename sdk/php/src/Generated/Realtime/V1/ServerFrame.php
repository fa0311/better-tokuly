<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Realtime\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.realtime.v1.ServerFrame`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ServerFrame extends Message
{
    public const FULL_NAME = 'tokuly.realtime.v1.ServerFrame';

    public string|int|null $reply_to = null;
    public ?string $topic = null;
    public ?Welcome $welcome = null;
    public ?Pong $pong = null;
    public ?Ack $ack = null;
    public ?Error $error = null;
    public ?PresenceEvent $presence = null;
    public ?TopicStats $topic_stats = null;
    public ?Event $event = null;
    public ?Unsubscribed $unsubscribed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reply_to', 'replyTo', 1, 'uint64', 'optional', null],
        ['topic', 'topic', 2, 'string', 'optional', null],
        ['welcome', 'welcome', 3, 'message', 'optional', ['message', Welcome::class]],
        ['pong', 'pong', 4, 'message', 'optional', ['message', Pong::class]],
        ['ack', 'ack', 5, 'message', 'optional', ['message', Ack::class]],
        ['error', 'error', 6, 'message', 'optional', ['message', Error::class]],
        ['presence', 'presence', 7, 'message', 'optional', ['message', PresenceEvent::class]],
        ['topic_stats', 'topicStats', 8, 'message', 'optional', ['message', TopicStats::class]],
        ['event', 'event', 9, 'message', 'optional', ['message', Event::class]],
        ['unsubscribed', 'unsubscribed', 27, 'message', 'optional', ['message', Unsubscribed::class]],
        ];
    }
}
