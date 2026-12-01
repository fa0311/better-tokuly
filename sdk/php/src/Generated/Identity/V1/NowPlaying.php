<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.NowPlaying`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class NowPlaying extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.NowPlaying';

    public ?string $provider = null;
    public ?string $title = null;
    public ?string $artist = null;
    public ?string $album = null;
    public ?string $artwork_url = null;
    public ?string $track_url = null;
    public ?int $duration_ms = null;
    public ?int $progress_ms = null;
    public ?bool $playing = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['provider', 'provider', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['artist', 'artist', 3, 'string', 'optional', null],
        ['album', 'album', 4, 'string', 'optional', null],
        ['artwork_url', 'artworkUrl', 5, 'string', 'optional', null],
        ['track_url', 'trackUrl', 6, 'string', 'optional', null],
        ['duration_ms', 'durationMs', 7, 'int32', 'optional', null],
        ['progress_ms', 'progressMs', 8, 'int32', 'optional', null],
        ['playing', 'playing', 9, 'bool', 'optional', null],
        ['updated_at', 'updatedAt', 10, 'message', 'optional', 'timestamp'],
        ];
    }
}
