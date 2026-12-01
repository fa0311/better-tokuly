<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Story`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Story extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Story';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $title = null;
    /** @var list<StoryItem> */
    public array $items = [];
    /** @var string|int|null StoryAudience name */
    public string|int|null $audience = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?bool $expired = null;
    public ?bool $viewed = null;
    public ?string $my_reaction = null;
    public ?int $view_count = null;
    public ?int $reaction_count = null;
    /** @var list<string> */
    public array $audience_user_ids = [];
    public ?bool $highlighted = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['title', 'title', 3, 'string', 'optional', null],
        ['items', 'items', 4, 'message', 'repeated', ['message', StoryItem::class]],
        ['audience', 'audience', 5, 'enum', 'optional', ['enum', StoryAudience::class]],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ['expires_at', 'expiresAt', 7, 'message', 'optional', 'timestamp'],
        ['expired', 'expired', 8, 'bool', 'optional', null],
        ['viewed', 'viewed', 9, 'bool', 'optional', null],
        ['my_reaction', 'myReaction', 10, 'string', 'optional', null],
        ['view_count', 'viewCount', 11, 'int32', 'optional', null],
        ['reaction_count', 'reactionCount', 12, 'int32', 'optional', null],
        ['audience_user_ids', 'audienceUserIds', 13, 'string', 'repeated', null],
        ['highlighted', 'highlighted', 14, 'bool', 'optional', null],
        ];
    }
}
