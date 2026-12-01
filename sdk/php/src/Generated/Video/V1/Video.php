<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\VideoInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.Video`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Video extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.Video';

    public ?VideoSummary $summary = null;
    public ?string $description = null;
    /** @var list<string> */
    public array $tags = [];
    public ?string $game = null;
    /** @var list<Chapter> */
    public array $chapters = [];
    public ?bool $comments_enabled = null;
    public ?VideoInfo $playback = null;
    /** @var string|int|null PlaybackBlock name */
    public string|int|null $playback_block = null;
    /** @var list<SubtitleTrack> */
    public array $subtitles = [];
    public ?VideoViewerState $viewer = null;
    public ?VideoStudioInfo $studio = null;
    public ?bool $allow_link = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['summary', 'summary', 1, 'message', 'optional', ['message', VideoSummary::class]],
        ['description', 'description', 2, 'string', 'optional', null],
        ['tags', 'tags', 3, 'string', 'repeated', null],
        ['game', 'game', 4, 'string', 'optional', null],
        ['chapters', 'chapters', 5, 'message', 'repeated', ['message', Chapter::class]],
        ['comments_enabled', 'commentsEnabled', 6, 'bool', 'optional', null],
        ['playback', 'playback', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Media\V1\VideoInfo::class]],
        ['playback_block', 'playbackBlock', 8, 'enum', 'optional', ['enum', PlaybackBlock::class]],
        ['subtitles', 'subtitles', 9, 'message', 'repeated', ['message', SubtitleTrack::class]],
        ['viewer', 'viewer', 10, 'message', 'optional', ['message', VideoViewerState::class]],
        ['studio', 'studio', 11, 'message', 'optional', ['message', VideoStudioInfo::class]],
        ['allow_link', 'allowLink', 12, 'bool', 'optional', null],
        ];
    }
}
