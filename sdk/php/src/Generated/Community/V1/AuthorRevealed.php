<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.AuthorRevealed`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AuthorRevealed extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.AuthorRevealed';

    public ?string $community_id = null;
    public ?UserSummary $actor = null;
    public ?string $thread_id = null;
    public ?string $reply_id = null;
    public ?string $reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['community_id', 'communityId', 1, 'string', 'optional', null],
        ['actor', 'actor', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['thread_id', 'threadId', 3, 'string', 'optional', null],
        ['reply_id', 'replyId', 4, 'string', 'optional', null],
        ['reason', 'reason', 5, 'string', 'optional', null],
        ];
    }
}
