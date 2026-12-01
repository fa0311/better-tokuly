<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.CalendarEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CalendarEvent extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.CalendarEvent';

    public ?string $id = null;
    public ?string $community_id = null;
    public ?UserSummary $organizer = null;
    public ?string $title = null;
    public ?string $description = null;
    public ?\DateTimeImmutable $starts_at = null;
    public ?\DateTimeImmutable $ends_at = null;
    public ?EventPlace $place = null;
    public ?bool $online = null;
    public ?string $online_url = null;
    public ?Image $cover = null;
    public ?int $capacity = null;
    public ?int $going_count = null;
    public ?int $waitlist_count = null;
    public ?int $interested_count = null;
    public ?int $attended_count = null;
    public ?bool $cancelled = null;
    public ?string $cancel_reason = null;
    public string|int|null $like_count = null;
    public ?int $comment_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?string $path = null;
    public ?CalendarEventViewer $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['community_id', 'communityId', 2, 'string', 'optional', null],
        ['organizer', 'organizer', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['title', 'title', 4, 'string', 'optional', null],
        ['description', 'description', 5, 'string', 'optional', null],
        ['starts_at', 'startsAt', 6, 'message', 'optional', 'timestamp'],
        ['ends_at', 'endsAt', 7, 'message', 'optional', 'timestamp'],
        ['place', 'place', 8, 'message', 'optional', ['message', EventPlace::class]],
        ['online', 'online', 9, 'bool', 'optional', null],
        ['online_url', 'onlineUrl', 10, 'string', 'optional', null],
        ['cover', 'cover', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['capacity', 'capacity', 12, 'int32', 'optional', null],
        ['going_count', 'goingCount', 13, 'int32', 'optional', null],
        ['waitlist_count', 'waitlistCount', 14, 'int32', 'optional', null],
        ['interested_count', 'interestedCount', 15, 'int32', 'optional', null],
        ['attended_count', 'attendedCount', 16, 'int32', 'optional', null],
        ['cancelled', 'cancelled', 17, 'bool', 'optional', null],
        ['cancel_reason', 'cancelReason', 18, 'string', 'optional', null],
        ['like_count', 'likeCount', 19, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 20, 'int32', 'optional', null],
        ['created_at', 'createdAt', 21, 'message', 'optional', 'timestamp'],
        ['path', 'path', 22, 'string', 'optional', null],
        ['viewer', 'viewer', 23, 'message', 'optional', ['message', CalendarEventViewer::class]],
        ];
    }
}
