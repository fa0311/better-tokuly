<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.CommentRemoved`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CommentRemoved extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.CommentRemoved';

    public ?string $comment_id = null;
    public ?string $parent_id = null;
    public ?int $removed_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['comment_id', 'commentId', 1, 'string', 'optional', null],
        ['parent_id', 'parentId', 2, 'string', 'optional', null],
        ['removed_count', 'removedCount', 3, 'int32', 'optional', null],
        ];
    }
}
