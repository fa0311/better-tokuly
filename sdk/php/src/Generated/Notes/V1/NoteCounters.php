<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NoteCounters`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NoteCounters extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NoteCounters';

    public ?string $note_id = null;
    public string|int|null $reply_count = null;
    public string|int|null $renote_count = null;
    public string|int|null $quote_count = null;
    public string|int|null $like_count = null;
    public string|int|null $view_count = null;
    public string|int|null $clip_count = null;
    public string|int|null $remote_reply_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['note_id', 'noteId', 1, 'string', 'optional', null],
        ['reply_count', 'replyCount', 2, 'int64', 'optional', null],
        ['renote_count', 'renoteCount', 3, 'int64', 'optional', null],
        ['quote_count', 'quoteCount', 4, 'int64', 'optional', null],
        ['like_count', 'likeCount', 5, 'int64', 'optional', null],
        ['view_count', 'viewCount', 6, 'int64', 'optional', null],
        ['clip_count', 'clipCount', 7, 'int64', 'optional', null],
        ['remote_reply_count', 'remoteReplyCount', 8, 'int64', 'optional', null],
        ];
    }
}
