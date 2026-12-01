<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.SubjectEngagement`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SubjectEngagement extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.SubjectEngagement';

    public ?SubjectRef $subject = null;
    public ?string $requested_id = null;
    public ?ReactionSummary $reactions = null;
    public string|int|null $comment_count = null;
    public string|int|null $bookmark_count = null;
    public string|int|null $share_count = null;
    public ?bool $bookmarked = null;
    public ?bool $interactions_enabled = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject', 'subject', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['requested_id', 'requestedId', 2, 'string', 'optional', null],
        ['reactions', 'reactions', 3, 'message', 'optional', ['message', ReactionSummary::class]],
        ['comment_count', 'commentCount', 4, 'int64', 'optional', null],
        ['bookmark_count', 'bookmarkCount', 5, 'int64', 'optional', null],
        ['share_count', 'shareCount', 6, 'int64', 'optional', null],
        ['bookmarked', 'bookmarked', 7, 'bool', 'optional', null],
        ['interactions_enabled', 'interactionsEnabled', 8, 'bool', 'optional', null],
        ];
    }
}
