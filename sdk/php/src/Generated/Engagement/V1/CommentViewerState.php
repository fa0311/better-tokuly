<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.CommentViewerState`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CommentViewerState extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.CommentViewerState';

    public ?Reaction $reaction = null;
    public ?bool $is_author = null;
    public ?bool $can_edit = null;
    public ?bool $can_delete = null;
    public ?bool $can_moderate = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reaction', 'reaction', 1, 'message', 'optional', ['message', Reaction::class]],
        ['is_author', 'isAuthor', 2, 'bool', 'optional', null],
        ['can_edit', 'canEdit', 3, 'bool', 'optional', null],
        ['can_delete', 'canDelete', 4, 'bool', 'optional', null],
        ['can_moderate', 'canModerate', 5, 'bool', 'optional', null],
        ];
    }
}
