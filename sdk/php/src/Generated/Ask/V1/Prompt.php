<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Prompt`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Prompt extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Prompt';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $text = null;
    public ?string $emoji = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $closes_at = null;
    public ?bool $open = null;
    public ?int $published_count = null;
    public ?int $response_count = null;
    public ?int $unseen_count = null;
    public ?int $held_count = null;
    public ?bool $responded = null;
    public ?bool $can_respond = null;
    public ?string $path = null;
    public ?bool $anonymous_available = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ['closes_at', 'closesAt', 6, 'message', 'optional', 'timestamp'],
        ['open', 'open', 7, 'bool', 'optional', null],
        ['published_count', 'publishedCount', 8, 'int32', 'optional', null],
        ['response_count', 'responseCount', 9, 'int32', 'optional', null],
        ['unseen_count', 'unseenCount', 10, 'int32', 'optional', null],
        ['held_count', 'heldCount', 11, 'int32', 'optional', null],
        ['responded', 'responded', 12, 'bool', 'optional', null],
        ['can_respond', 'canRespond', 13, 'bool', 'optional', null],
        ['path', 'path', 14, 'string', 'optional', null],
        ['anonymous_available', 'anonymousAvailable', 15, 'bool', 'optional', null],
        ];
    }
}
