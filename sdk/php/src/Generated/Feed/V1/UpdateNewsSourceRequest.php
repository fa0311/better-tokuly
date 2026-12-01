<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.UpdateNewsSourceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateNewsSourceRequest extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.UpdateNewsSourceRequest';

    public ?string $source_id = null;
    public ?string $name = null;
    public ?string $feed_url = null;
    public ?string $site_url = null;
    public ?string $language = null;
    public ?NewsTagList $default_tags = null;
    public ?bool $enabled = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['source_id', 'sourceId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['feed_url', 'feedUrl', 3, 'string', 'optional', null],
        ['site_url', 'siteUrl', 4, 'string', 'optional', null],
        ['language', 'language', 5, 'string', 'optional', null],
        ['default_tags', 'defaultTags', 6, 'message', 'optional', ['message', NewsTagList::class]],
        ['enabled', 'enabled', 7, 'bool', 'optional', null],
        ];
    }
}
