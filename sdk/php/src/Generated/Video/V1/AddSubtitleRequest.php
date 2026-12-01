<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.AddSubtitleRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AddSubtitleRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.AddSubtitleRequest';

    public ?string $video_id = null;
    public ?string $asset_id = null;
    public ?string $content = null;
    public ?string $language = null;
    public ?string $label = null;
    public ?bool $is_default = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['video_id', 'videoId', 1, 'string', 'optional', null],
        ['asset_id', 'assetId', 2, 'string', 'optional', null],
        ['content', 'content', 3, 'string', 'optional', null],
        ['language', 'language', 4, 'string', 'optional', null],
        ['label', 'label', 5, 'string', 'optional', null],
        ['is_default', 'isDefault', 6, 'bool', 'optional', null],
        ];
    }
}
