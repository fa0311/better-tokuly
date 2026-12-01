<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.CreateAnnouncementRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateAnnouncementRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.CreateAnnouncementRequest';

    /** @var string|int|null AnnouncementCategory name */
    public string|int|null $category = null;
    public ?LocalizedText $title = null;
    public ?LocalizedText $summary = null;
    public ?LocalizedText $body = null;
    public ?Image $image = null;
    public ?bool $pinned = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['category', 'category', 1, 'enum', 'optional', ['enum', AnnouncementCategory::class]],
        ['title', 'title', 2, 'message', 'optional', ['message', LocalizedText::class]],
        ['summary', 'summary', 3, 'message', 'optional', ['message', LocalizedText::class]],
        ['body', 'body', 4, 'message', 'optional', ['message', LocalizedText::class]],
        ['image', 'image', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['pinned', 'pinned', 6, 'bool', 'optional', null],
        ];
    }
}
