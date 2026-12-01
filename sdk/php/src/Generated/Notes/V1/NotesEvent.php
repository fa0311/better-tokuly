<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.NotesEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NotesEvent extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.NotesEvent';

    public ?NoteCounters $counters_changed = null;
    public ?string $note_deleted_id = null;
    public ?NoteLinkPreview $link_preview_resolved = null;
    public ?Story $story_posted = null;
    public ?StoryRef $story_deleted = null;
    public ?StoryReaction $story_reaction = null;
    public ?StoryViewCount $story_viewed = null;
    public ?PollTally $poll_updated = null;
    public ?NoteEdited $note_edited = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['counters_changed', 'countersChanged', 1, 'message', 'optional', ['message', NoteCounters::class]],
        ['note_deleted_id', 'noteDeletedId', 2, 'string', 'optional', null],
        ['link_preview_resolved', 'linkPreviewResolved', 3, 'message', 'optional', ['message', NoteLinkPreview::class]],
        ['story_posted', 'storyPosted', 4, 'message', 'optional', ['message', Story::class]],
        ['story_deleted', 'storyDeleted', 5, 'message', 'optional', ['message', StoryRef::class]],
        ['story_reaction', 'storyReaction', 6, 'message', 'optional', ['message', StoryReaction::class]],
        ['story_viewed', 'storyViewed', 7, 'message', 'optional', ['message', StoryViewCount::class]],
        ['poll_updated', 'pollUpdated', 8, 'message', 'optional', ['message', PollTally::class]],
        ['note_edited', 'noteEdited', 9, 'message', 'optional', ['message', NoteEdited::class]],
        ];
    }
}
