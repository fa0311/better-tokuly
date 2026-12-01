<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ListCommentsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListCommentsResponse extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ListCommentsResponse';

    /** @var list<Comment> */
    public array $comments = [];
    public ?PageInfo $page = null;
    public string|int|null $total_count = null;
    public ?bool $comments_enabled = null;
    public ?bool $viewer_can_moderate = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['comments', 'comments', 1, 'message', 'repeated', ['message', Comment::class]],
        ['page', 'page', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['total_count', 'totalCount', 3, 'int64', 'optional', null],
        ['comments_enabled', 'commentsEnabled', 4, 'bool', 'optional', null],
        ['viewer_can_moderate', 'viewerCanModerate', 5, 'bool', 'optional', null],
        ];
    }
}
