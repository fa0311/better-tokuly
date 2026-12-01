<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.OverlaySettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class OverlaySettings extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.OverlaySettings';

    public ?ChatBoxSettings $chat_box = null;
    public ?AlertBoxSettings $alert_box = null;
    public ?GoalSettings $goal = null;
    public ?PollWidgetSettings $poll = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['chat_box', 'chatBox', 1, 'message', 'optional', ['message', ChatBoxSettings::class]],
        ['alert_box', 'alertBox', 2, 'message', 'optional', ['message', AlertBoxSettings::class]],
        ['goal', 'goal', 3, 'message', 'optional', ['message', GoalSettings::class]],
        ['poll', 'poll', 4, 'message', 'optional', ['message', PollWidgetSettings::class]],
        ];
    }
}
