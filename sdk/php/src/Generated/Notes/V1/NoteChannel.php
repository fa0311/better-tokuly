<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NoteChannel`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NoteChannel extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NoteChannel';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?Image $banner = null;
    public ?string $color = null;
    public string|int|null $follower_count = null;
    public string|int|null $note_count = null;
    public ?bool $archived = null;
    public ?\DateTimeImmutable $last_note_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $following = null;
    public ?bool $is_owner = null;
    public ?bool $is_moderator = null;
    /** @var list<string> */
    public array $pinned_note_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['banner', 'banner', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['color', 'color', 6, 'string', 'optional', null],
        ['follower_count', 'followerCount', 7, 'int64', 'optional', null],
        ['note_count', 'noteCount', 8, 'int64', 'optional', null],
        ['archived', 'archived', 9, 'bool', 'optional', null],
        ['last_note_at', 'lastNoteAt', 10, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ['following', 'following', 12, 'bool', 'optional', null],
        ['is_owner', 'isOwner', 13, 'bool', 'optional', null],
        ['is_moderator', 'isModerator', 14, 'bool', 'optional', null],
        ['pinned_note_ids', 'pinnedNoteIds', 15, 'string', 'repeated', null],
        ];
    }
}
