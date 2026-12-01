<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.FeedItem`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class FeedItem extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.FeedItem';

    public ?Short $short = null;
    /** @var string|int|null FeedReason name */
    public string|int|null $reason = null;
    public ?string $hashtag = null;
    public ?UserSummary $friend = null;
    public ?bool $repeat = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['short', 'short', 1, 'message', 'optional', ['message', Short::class]],
        ['reason', 'reason', 2, 'enum', 'optional', ['enum', FeedReason::class]],
        ['hashtag', 'hashtag', 3, 'string', 'optional', null],
        ['friend', 'friend', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['repeat', 'repeat', 5, 'bool', 'optional', null],
        ];
    }
}
