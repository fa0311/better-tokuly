<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.ChannelSection`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ChannelSection extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.ChannelSection';

    /** @var string|int|null ChannelSectionKind name */
    public string|int|null $kind = null;
    /** @var list<VideoSummary> */
    public array $videos = [];
    /** @var list<Playlist> */
    public array $playlists = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', ChannelSectionKind::class]],
        ['videos', 'videos', 2, 'message', 'repeated', ['message', VideoSummary::class]],
        ['playlists', 'playlists', 3, 'message', 'repeated', ['message', Playlist::class]],
        ];
    }
}
