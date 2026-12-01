<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ManagedAnnouncement`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ManagedAnnouncement extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ManagedAnnouncement';

    public ?string $id = null;
    /** @var string|int|null AnnouncementCategory name */
    public string|int|null $category = null;
    public ?LocalizedText $title = null;
    public ?LocalizedText $summary = null;
    public ?LocalizedText $body = null;
    public ?Image $image = null;
    public ?bool $pinned = null;
    /** @var string|int|null AnnouncementStatus name */
    public string|int|null $status = null;
    public ?\DateTimeImmutable $published_at = null;
    public ?bool $notify_users = null;
    public ?\DateTimeImmutable $notified_at = null;
    public ?int $notified_count = null;
    public ?UserSummary $author = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['category', 'category', 2, 'enum', 'optional', ['enum', AnnouncementCategory::class]],
        ['title', 'title', 3, 'message', 'optional', ['message', LocalizedText::class]],
        ['summary', 'summary', 4, 'message', 'optional', ['message', LocalizedText::class]],
        ['body', 'body', 5, 'message', 'optional', ['message', LocalizedText::class]],
        ['image', 'image', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['pinned', 'pinned', 7, 'bool', 'optional', null],
        ['status', 'status', 8, 'enum', 'optional', ['enum', AnnouncementStatus::class]],
        ['published_at', 'publishedAt', 9, 'message', 'optional', 'timestamp'],
        ['notify_users', 'notifyUsers', 10, 'bool', 'optional', null],
        ['notified_at', 'notifiedAt', 11, 'message', 'optional', 'timestamp'],
        ['notified_count', 'notifiedCount', 12, 'int32', 'optional', null],
        ['author', 'author', 13, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 14, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 15, 'message', 'optional', 'timestamp'],
        ];
    }
}
