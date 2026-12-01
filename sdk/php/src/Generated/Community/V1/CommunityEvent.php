<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CommunityEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CommunityEvent extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CommunityEvent';

    public ?ThreadCreated $thread_created = null;
    public ?ThreadUpdated $thread_updated = null;
    public ?ThreadRemoved $thread_removed = null;
    public ?ReplyCreated $reply_created = null;
    public ?ReplyUpdated $reply_updated = null;
    public ?ReplyRemoved $reply_removed = null;
    public ?ThreadCountsChanged $thread_counts_changed = null;
    public ?ChannelsChanged $channels_changed = null;
    public ?CalendarEventChanged $calendar_event_changed = null;
    public ?CommunityChanged $community_changed = null;
    public ?MembershipChanged $membership_changed = null;
    public ?StaffQueueChanged $staff_queue_changed = null;
    public ?AuthorRevealed $author_revealed = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['thread_created', 'threadCreated', 1, 'message', 'optional', ['message', ThreadCreated::class]],
        ['thread_updated', 'threadUpdated', 2, 'message', 'optional', ['message', ThreadUpdated::class]],
        ['thread_removed', 'threadRemoved', 3, 'message', 'optional', ['message', ThreadRemoved::class]],
        ['reply_created', 'replyCreated', 4, 'message', 'optional', ['message', ReplyCreated::class]],
        ['reply_updated', 'replyUpdated', 5, 'message', 'optional', ['message', ReplyUpdated::class]],
        ['reply_removed', 'replyRemoved', 6, 'message', 'optional', ['message', ReplyRemoved::class]],
        ['thread_counts_changed', 'threadCountsChanged', 7, 'message', 'optional', ['message', ThreadCountsChanged::class]],
        ['channels_changed', 'channelsChanged', 8, 'message', 'optional', ['message', ChannelsChanged::class]],
        ['calendar_event_changed', 'calendarEventChanged', 9, 'message', 'optional', ['message', CalendarEventChanged::class]],
        ['community_changed', 'communityChanged', 10, 'message', 'optional', ['message', CommunityChanged::class]],
        ['membership_changed', 'membershipChanged', 11, 'message', 'optional', ['message', MembershipChanged::class]],
        ['staff_queue_changed', 'staffQueueChanged', 12, 'message', 'optional', ['message', StaffQueueChanged::class]],
        ['author_revealed', 'authorRevealed', 13, 'message', 'optional', ['message', AuthorRevealed::class]],
        ];
    }
}
