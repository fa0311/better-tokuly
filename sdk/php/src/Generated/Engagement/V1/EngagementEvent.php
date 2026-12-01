<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.EngagementEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EngagementEvent extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.EngagementEvent';

    public ?SubjectRef $subject = null;
    public ?CommentAdded $comment_added = null;
    public ?CommentUpdated $comment_updated = null;
    public ?CommentRemoved $comment_removed = null;
    public ?CommentPinned $comment_pinned = null;
    public ?CountersChanged $counters_changed = null;
    public ?ReviewQueueChanged $review_queue_changed = null;
    public ?ReactionAdded $reaction_added = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['comment_added', 'commentAdded', 2, 'message', 'optional', ['message', CommentAdded::class]],
        ['comment_updated', 'commentUpdated', 3, 'message', 'optional', ['message', CommentUpdated::class]],
        ['comment_removed', 'commentRemoved', 4, 'message', 'optional', ['message', CommentRemoved::class]],
        ['comment_pinned', 'commentPinned', 5, 'message', 'optional', ['message', CommentPinned::class]],
        ['counters_changed', 'countersChanged', 6, 'message', 'optional', ['message', CountersChanged::class]],
        ['review_queue_changed', 'reviewQueueChanged', 7, 'message', 'optional', ['message', ReviewQueueChanged::class]],
        ['reaction_added', 'reactionAdded', 8, 'message', 'optional', ['message', ReactionAdded::class]],
        ];
    }
}
