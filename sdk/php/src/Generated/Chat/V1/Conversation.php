<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.chat.v1.Conversation`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Conversation extends Message
{
    public const FULL_NAME = 'tokuly.chat.v1.Conversation';

    public ?string $id = null;
    /** @var string|int|null ConversationKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?Image $icon = null;
    public ?int $member_count = null;
    /** @var list<UserSummary> */
    public array $members = [];
    public ?Message $last_message = null;
    public string|int|null $last_seq = null;
    public ?\DateTimeImmutable $last_activity_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $read_only = null;
    public ?string $active_call_id = null;
    public ?ViewerState $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', ConversationKind::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['icon', 'icon', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['member_count', 'memberCount', 5, 'int32', 'optional', null],
        ['members', 'members', 6, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['last_message', 'lastMessage', 7, 'message', 'optional', ['message', Message::class]],
        ['last_seq', 'lastSeq', 8, 'int64', 'optional', null],
        ['last_activity_at', 'lastActivityAt', 9, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['read_only', 'readOnly', 11, 'bool', 'optional', null],
        ['active_call_id', 'activeCallId', 12, 'string', 'optional', null],
        ['viewer', 'viewer', 15, 'message', 'optional', ['message', ViewerState::class]],
        ];
    }
}
