<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.Announcement`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Announcement extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.Announcement';

    public ?string $id = null;
    /** @var string|int|null AnnouncementCategory name */
    public string|int|null $category = null;
    public ?string $title = null;
    public ?string $summary = null;
    public ?string $body = null;
    public ?Image $image = null;
    public ?bool $pinned = null;
    public ?\DateTimeImmutable $published_at = null;
    public ?string $locale = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['category', 'category', 2, 'enum', 'optional', ['enum', AnnouncementCategory::class]],
        ['title', 'title', 3, 'string', 'optional', null],
        ['summary', 'summary', 4, 'string', 'optional', null],
        ['body', 'body', 5, 'string', 'optional', null],
        ['image', 'image', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['pinned', 'pinned', 7, 'bool', 'optional', null],
        ['published_at', 'publishedAt', 8, 'message', 'optional', 'timestamp'],
        ['locale', 'locale', 9, 'string', 'optional', null],
        ];
    }
}
