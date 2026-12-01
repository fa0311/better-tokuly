<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.LiveEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LiveEvent extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.LiveEvent';

    public ?StreamSummary $stream_updated = null;
    public ?StreamStats $stats = null;
    public ?ChatMessage $chat_message = null;
    public ?ChatMessageDeleted $chat_message_deleted = null;
    public ?ChatUserCleared $chat_user_cleared = null;
    public ?ChatPinChanged $chat_pin_changed = null;
    public ?ChatSettingsChanged $chat_settings_changed = null;
    public ?ChatRestrictionChanged $chat_restriction_changed = null;
    public ?Poll $poll_updated = null;
    public ?Raid $raid = null;
    public ?EncoderState $encoder_state = null;
    public ?Clip $clip_updated = null;
    public ?Alert $alert = null;
    public ?GoalProgress $goal_progress = null;
    public ?OverlayChanged $overlay_changed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['stream_updated', 'streamUpdated', 1, 'message', 'optional', ['message', StreamSummary::class]],
        ['stats', 'stats', 2, 'message', 'optional', ['message', StreamStats::class]],
        ['chat_message', 'chatMessage', 3, 'message', 'optional', ['message', ChatMessage::class]],
        ['chat_message_deleted', 'chatMessageDeleted', 4, 'message', 'optional', ['message', ChatMessageDeleted::class]],
        ['chat_user_cleared', 'chatUserCleared', 5, 'message', 'optional', ['message', ChatUserCleared::class]],
        ['chat_pin_changed', 'chatPinChanged', 6, 'message', 'optional', ['message', ChatPinChanged::class]],
        ['chat_settings_changed', 'chatSettingsChanged', 7, 'message', 'optional', ['message', ChatSettingsChanged::class]],
        ['chat_restriction_changed', 'chatRestrictionChanged', 8, 'message', 'optional', ['message', ChatRestrictionChanged::class]],
        ['poll_updated', 'pollUpdated', 9, 'message', 'optional', ['message', Poll::class]],
        ['raid', 'raid', 10, 'message', 'optional', ['message', Raid::class]],
        ['encoder_state', 'encoderState', 11, 'message', 'optional', ['message', EncoderState::class]],
        ['clip_updated', 'clipUpdated', 12, 'message', 'optional', ['message', Clip::class]],
        ['alert', 'alert', 13, 'message', 'optional', ['message', Alert::class]],
        ['goal_progress', 'goalProgress', 14, 'message', 'optional', ['message', GoalProgress::class]],
        ['overlay_changed', 'overlayChanged', 15, 'message', 'optional', ['message', OverlayChanged::class]],
        ];
    }
}
