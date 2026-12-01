<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ThreadViewer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ThreadViewer extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ThreadViewer';

    public ?bool $mine = null;
    public ?bool $following = null;
    public ?bool $unread = null;
    public ?int $unread_reply_count = null;
    public ?bool $can_edit = null;
    public ?bool $can_delete = null;
    public ?bool $can_moderate = null;
    public ?bool $can_reply = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['mine', 'mine', 1, 'bool', 'optional', null],
        ['following', 'following', 2, 'bool', 'optional', null],
        ['unread', 'unread', 3, 'bool', 'optional', null],
        ['unread_reply_count', 'unreadReplyCount', 4, 'int32', 'optional', null],
        ['can_edit', 'canEdit', 5, 'bool', 'optional', null],
        ['can_delete', 'canDelete', 6, 'bool', 'optional', null],
        ['can_moderate', 'canModerate', 7, 'bool', 'optional', null],
        ['can_reply', 'canReply', 8, 'bool', 'optional', null],
        ];
    }
}
