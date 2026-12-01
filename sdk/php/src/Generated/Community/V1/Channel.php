<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.Channel`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Channel extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.Channel';

    public ?string $id = null;
    public ?string $community_id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?string $emoji = null;
    public ?int $position = null;
    /** @var string|int|null PostingPolicy name */
    public string|int|null $posting = null;
    public ?bool $anonymous = null;
    public ?int $slow_mode_seconds = null;
    public ?int $thread_count = null;
    public ?\DateTimeImmutable $last_activity_at = null;
    public ?bool $has_unread = null;
    public ?bool $can_post = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['community_id', 'communityId', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['emoji', 'emoji', 5, 'string', 'optional', null],
        ['position', 'position', 6, 'int32', 'optional', null],
        ['posting', 'posting', 7, 'enum', 'optional', ['enum', PostingPolicy::class]],
        ['anonymous', 'anonymous', 8, 'bool', 'optional', null],
        ['slow_mode_seconds', 'slowModeSeconds', 9, 'int32', 'optional', null],
        ['thread_count', 'threadCount', 10, 'int32', 'optional', null],
        ['last_activity_at', 'lastActivityAt', 11, 'message', 'optional', 'timestamp'],
        ['has_unread', 'hasUnread', 12, 'bool', 'optional', null],
        ['can_post', 'canPost', 13, 'bool', 'optional', null],
        ];
    }
}
