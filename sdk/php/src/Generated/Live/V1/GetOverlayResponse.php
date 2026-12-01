<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.GetOverlayResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetOverlayResponse extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.GetOverlayResponse';

    public ?Overlay $overlay = null;
    public ?string $css = null;
    public ?ChannelSummary $channel = null;
    public ?StreamSummary $stream = null;
    public ?string $realtime_topic = null;
    /** @var list<ChatMessage> */
    public array $recent_messages = [];
    public ?GoalProgress $goal = null;
    public ?Poll $poll = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['overlay', 'overlay', 1, 'message', 'optional', ['message', Overlay::class]],
        ['css', 'css', 2, 'string', 'optional', null],
        ['channel', 'channel', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['stream', 'stream', 4, 'message', 'optional', ['message', StreamSummary::class]],
        ['realtime_topic', 'realtimeTopic', 5, 'string', 'optional', null],
        ['recent_messages', 'recentMessages', 6, 'message', 'repeated', ['message', ChatMessage::class]],
        ['goal', 'goal', 7, 'message', 'optional', ['message', GoalProgress::class]],
        ['poll', 'poll', 8, 'message', 'optional', ['message', Poll::class]],
        ];
    }
}
