<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ModerationLogEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ModerationLogEntry extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ModerationLogEntry';

    public ?string $id = null;
    /** @var string|int|null ModerationAction name */
    public string|int|null $action = null;
    public ?UserSummary $actor = null;
    public ?bool $site_moderation = null;
    public ?UserSummary $target_user = null;
    public ?Pseudonym $target_pseudonym = null;
    public ?string $thread_id = null;
    public ?string $reply_id = null;
    public ?string $channel_id = null;
    public ?string $event_id = null;
    public ?string $reason = null;
    /** @var array<string,string> */
    public array $details = [];
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['action', 'action', 2, 'enum', 'optional', ['enum', ModerationAction::class]],
        ['actor', 'actor', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['site_moderation', 'siteModeration', 4, 'bool', 'optional', null],
        ['target_user', 'targetUser', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['target_pseudonym', 'targetPseudonym', 6, 'message', 'optional', ['message', Pseudonym::class]],
        ['thread_id', 'threadId', 7, 'string', 'optional', null],
        ['reply_id', 'replyId', 8, 'string', 'optional', null],
        ['channel_id', 'channelId', 9, 'string', 'optional', null],
        ['event_id', 'eventId', 10, 'string', 'optional', null],
        ['reason', 'reason', 11, 'string', 'optional', null],
        ['details', 'details', 12, 'message', 'repeated', ['map', 'string', 'string', null]],
        ['created_at', 'createdAt', 13, 'message', 'optional', 'timestamp'],
        ];
    }
}
