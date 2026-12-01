<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.QuotedReply`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class QuotedReply extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.QuotedReply';

    public ?string $reply_id = null;
    public ?UserSummary $author = null;
    public ?Pseudonym $pseudonym = null;
    public ?string $excerpt = null;
    public ?bool $unavailable = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['reply_id', 'replyId', 1, 'string', 'optional', null],
        ['author', 'author', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['pseudonym', 'pseudonym', 3, 'message', 'optional', ['message', Pseudonym::class]],
        ['excerpt', 'excerpt', 4, 'string', 'optional', null],
        ['unavailable', 'unavailable', 5, 'bool', 'optional', null],
        ];
    }
}
