<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CommunityViewer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CommunityViewer extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CommunityViewer';

    /** @var string|int|null MembershipStatus name */
    public string|int|null $status = null;
    /** @var string|int|null MemberRole name */
    public string|int|null $role = null;
    /** @var list<string|int> */
    public array $permissions = [];
    /** @var string|int|null NotificationLevel name */
    public string|int|null $notification_level = null;
    public ?bool $show_on_profile = null;
    public ?\DateTimeImmutable $joined_at = null;
    public ?\DateTimeImmutable $timeout_until = null;
    public ?bool $has_unread = null;
    public ?int $pending_request_count = null;
    public ?int $review_queue_count = null;
    public ?string $ban_reason = null;
    public ?\DateTimeImmutable $ban_expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['status', 'status', 1, 'enum', 'optional', ['enum', MembershipStatus::class]],
        ['role', 'role', 2, 'enum', 'optional', ['enum', MemberRole::class]],
        ['permissions', 'permissions', 3, 'enum', 'repeated', ['enum', Permission::class]],
        ['notification_level', 'notificationLevel', 4, 'enum', 'optional', ['enum', NotificationLevel::class]],
        ['show_on_profile', 'showOnProfile', 5, 'bool', 'optional', null],
        ['joined_at', 'joinedAt', 6, 'message', 'optional', 'timestamp'],
        ['timeout_until', 'timeoutUntil', 7, 'message', 'optional', 'timestamp'],
        ['has_unread', 'hasUnread', 8, 'bool', 'optional', null],
        ['pending_request_count', 'pendingRequestCount', 9, 'int32', 'optional', null],
        ['review_queue_count', 'reviewQueueCount', 10, 'int32', 'optional', null],
        ['ban_reason', 'banReason', 11, 'string', 'optional', null],
        ['ban_expires_at', 'banExpiresAt', 12, 'message', 'optional', 'timestamp'],
        ];
    }
}
