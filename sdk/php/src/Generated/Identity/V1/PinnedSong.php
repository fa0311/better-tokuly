<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.PinnedSong`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PinnedSong extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.PinnedSong';

    public ?string $provider = null;
    public ?string $track_id = null;
    public ?string $title = null;
    public ?string $artist = null;
    public ?string $album = null;
    public ?string $artwork_url = null;
    public ?string $track_url = null;
    public ?\DateTimeImmutable $pinned_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'string', 'optional', null],
        ['track_id', 'trackId', 2, 'string', 'optional', null],
        ['title', 'title', 3, 'string', 'optional', null],
        ['artist', 'artist', 4, 'string', 'optional', null],
        ['album', 'album', 5, 'string', 'optional', null],
        ['artwork_url', 'artworkUrl', 6, 'string', 'optional', null],
        ['track_url', 'trackUrl', 7, 'string', 'optional', null],
        ['pinned_at', 'pinnedAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
