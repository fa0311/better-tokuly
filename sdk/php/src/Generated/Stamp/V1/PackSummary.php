<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\StampRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.stamp.v1.PackSummary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PackSummary extends Message
{
    public const FULL_NAME = 'tokuly.stamp.v1.PackSummary';

    public ?string $id = null;
    public ?string $short_id = null;
    public ?string $name = null;
    public ?Image $cover = null;
    public ?UserSummary $creator = null;
    public ?bool $official = null;
    public ?int $price = null;
    public ?int $stamp_count = null;
    public ?bool $animated = null;
    /** @var list<string> */
    public array $tags = [];
    /** @var string|int|null PackStatus name */
    public string|int|null $status = null;
    public ?bool $featured = null;
    public string|int|null $install_count = null;
    public string|int|null $send_count = null;
    public string|int|null $like_count = null;
    public string|int|null $comment_count = null;
    public ?\DateTimeImmutable $published_at = null;
    /** @var list<StampRef> */
    public array $previews = [];
    public ?PackViewerState $viewer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['short_id', 'shortId', 2, 'string', 'optional', null],
        ['name', 'name', 3, 'string', 'optional', null],
        ['cover', 'cover', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['creator', 'creator', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['official', 'official', 6, 'bool', 'optional', null],
        ['price', 'price', 7, 'int32', 'optional', null],
        ['stamp_count', 'stampCount', 8, 'int32', 'optional', null],
        ['animated', 'animated', 9, 'bool', 'optional', null],
        ['tags', 'tags', 10, 'string', 'repeated', null],
        ['status', 'status', 11, 'enum', 'optional', ['enum', PackStatus::class]],
        ['featured', 'featured', 12, 'bool', 'optional', null],
        ['install_count', 'installCount', 13, 'int64', 'optional', null],
        ['send_count', 'sendCount', 14, 'int64', 'optional', null],
        ['like_count', 'likeCount', 15, 'int64', 'optional', null],
        ['comment_count', 'commentCount', 16, 'int64', 'optional', null],
        ['published_at', 'publishedAt', 17, 'message', 'optional', 'timestamp'],
        ['previews', 'previews', 18, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['viewer', 'viewer', 19, 'message', 'optional', ['message', PackViewerState::class]],
        ];
    }
}
