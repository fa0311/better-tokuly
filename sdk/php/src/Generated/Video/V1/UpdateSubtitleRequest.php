<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.video.v1.UpdateSubtitleRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateSubtitleRequest extends Message
{
    public const FULL_NAME = 'tokuly.video.v1.UpdateSubtitleRequest';

    public ?string $subtitle_id = null;
    public ?string $language = null;
    public ?string $label = null;
    public ?bool $is_default = null;
    public ?string $asset_id = null;
    public ?string $content = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subtitle_id', 'subtitleId', 1, 'string', 'optional', null],
        ['language', 'language', 2, 'string', 'optional', null],
        ['label', 'label', 3, 'string', 'optional', null],
        ['is_default', 'isDefault', 4, 'bool', 'optional', null],
        ['asset_id', 'assetId', 5, 'string', 'optional', null],
        ['content', 'content', 6, 'string', 'optional', null],
        ];
    }
}
