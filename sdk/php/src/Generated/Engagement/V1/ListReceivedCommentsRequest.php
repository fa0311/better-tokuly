<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;
use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ListReceivedCommentsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListReceivedCommentsRequest extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ListReceivedCommentsRequest';

    /** @var string|int|null CommentStatus name */
    public string|int|null $status = null;
    public ?SubjectRef $subject = null;
    public ?string $query = null;
    public ?string $author_of_comment_id = null;
    /** @var string|int|null AuthorKind name */
    public string|int|null $author_kind = null;
    public ?\DateTimeImmutable $created_after = null;
    public ?\DateTimeImmutable $created_before = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['status', 'status', 1, 'enum', 'optional', ['enum', CommentStatus::class]],
        ['subject', 'subject', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['query', 'query', 3, 'string', 'optional', null],
        ['author_of_comment_id', 'authorOfCommentId', 4, 'string', 'optional', null],
        ['author_kind', 'authorKind', 5, 'enum', 'optional', ['enum', AuthorKind::class]],
        ['created_after', 'createdAfter', 6, 'message', 'optional', 'timestamp'],
        ['created_before', 'createdBefore', 7, 'message', 'optional', 'timestamp'],
        ['page', 'page', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
