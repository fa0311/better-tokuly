<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.Capabilities`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Capabilities extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.Capabilities';

    public ?int $max_text_length = null;
    public ?int $max_attachments = null;
    public ?int $max_group_members = null;
    public ?int $edit_window_seconds = null;
    public ?int $request_message_limit = null;
    public ?int $max_pinned_messages = null;
    public ?int $pov_answer_seconds = null;
    public ?int $pov_reply_seconds = null;
    public ?bool $calls_enabled = null;
    public ?int $ring_seconds = null;
    public ?bool $assist_enabled = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['max_text_length', 'maxTextLength', 1, 'int32', 'optional', null],
        ['max_attachments', 'maxAttachments', 2, 'int32', 'optional', null],
        ['max_group_members', 'maxGroupMembers', 3, 'int32', 'optional', null],
        ['edit_window_seconds', 'editWindowSeconds', 4, 'int32', 'optional', null],
        ['request_message_limit', 'requestMessageLimit', 5, 'int32', 'optional', null],
        ['max_pinned_messages', 'maxPinnedMessages', 6, 'int32', 'optional', null],
        ['pov_answer_seconds', 'povAnswerSeconds', 7, 'int32', 'optional', null],
        ['pov_reply_seconds', 'povReplySeconds', 8, 'int32', 'optional', null],
        ['calls_enabled', 'callsEnabled', 9, 'bool', 'optional', null],
        ['ring_seconds', 'ringSeconds', 10, 'int32', 'optional', null],
        ['assist_enabled', 'assistEnabled', 11, 'bool', 'optional', null],
        ];
    }
}
