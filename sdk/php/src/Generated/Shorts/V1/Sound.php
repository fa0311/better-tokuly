<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\ChannelSummary;
use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.shorts.v1.Sound`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Sound extends Message
{
    public const FULL_NAME = 'tokuly.shorts.v1.Sound';

    public ?string $id = null;
    /** @var string|int|null SoundKind name */
    public string|int|null $kind = null;
    public ?string $title = null;
    public ?string $artist = null;
    public ?ChannelSummary $channel = null;
    public ?string $origin_short_id = null;
    public string|int|null $use_count = null;
    public ?Image $cover = null;
    public ?bool $reusable = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', SoundKind::class]],
        ['title', 'title', 3, 'string', 'optional', null],
        ['artist', 'artist', 4, 'string', 'optional', null],
        ['channel', 'channel', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\ChannelSummary::class]],
        ['origin_short_id', 'originShortId', 6, 'string', 'optional', null],
        ['use_count', 'useCount', 7, 'int64', 'optional', null],
        ['cover', 'cover', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['reusable', 'reusable', 9, 'bool', 'optional', null],
        ];
    }
}
