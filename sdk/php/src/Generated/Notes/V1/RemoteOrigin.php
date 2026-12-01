<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.RemoteOrigin`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RemoteOrigin extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.RemoteOrigin';

    public ?string $actor_url = null;
    public ?string $address = null;
    public ?string $url = null;
    public ?bool $has_media = null;
    /** @var list<RemoteImage> */
    public array $images = [];
    /** @var list<RemoteMedia> */
    public array $media = [];
    /** @var list<TextEmoji> */
    public array $author_emojis = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['actor_url', 'actorUrl', 1, 'string', 'optional', null],
        ['address', 'address', 2, 'string', 'optional', null],
        ['url', 'url', 3, 'string', 'optional', null],
        ['has_media', 'hasMedia', 4, 'bool', 'optional', null],
        ['images', 'images', 5, 'message', 'repeated', ['message', RemoteImage::class]],
        ['media', 'media', 6, 'message', 'repeated', ['message', RemoteMedia::class]],
        ['author_emojis', 'authorEmojis', 7, 'message', 'repeated', ['message', TextEmoji::class]],
        ];
    }
}
