<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.VideoInfo`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class VideoInfo extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.VideoInfo';

    public ?float $duration_seconds = null;
    public ?int $width = null;
    public ?int $height = null;
    public ?float $frame_rate = null;
    public ?string $hls_url = null;
    public ?string $mp4_url = null;
    public ?Image $poster = null;
    public ?string $storyboard_url = null;
    /** @var list<Rendition> */
    public array $renditions = [];
    public ?bool $has_audio = null;
    public ?string $preview_url = null;
    public ?float $loudness_lufs = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['duration_seconds', 'durationSeconds', 1, 'double', 'optional', null],
        ['width', 'width', 2, 'int32', 'optional', null],
        ['height', 'height', 3, 'int32', 'optional', null],
        ['frame_rate', 'frameRate', 4, 'double', 'optional', null],
        ['hls_url', 'hlsUrl', 5, 'string', 'optional', null],
        ['mp4_url', 'mp4Url', 6, 'string', 'optional', null],
        ['poster', 'poster', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['storyboard_url', 'storyboardUrl', 8, 'string', 'optional', null],
        ['renditions', 'renditions', 9, 'message', 'repeated', ['message', Rendition::class]],
        ['has_audio', 'hasAudio', 10, 'bool', 'optional', null],
        ['preview_url', 'previewUrl', 11, 'string', 'optional', null],
        ['loudness_lufs', 'loudnessLufs', 12, 'double', 'optional', null],
        ];
    }
}
