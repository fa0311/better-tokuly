<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.Attachment`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Attachment extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.Attachment';

    public ?string $asset_id = null;
    /** @var string|int|null AssetKind name */
    public string|int|null $kind = null;
    public ?string $url = null;
    public ?string $content_type = null;
    public string|int|null $size_bytes = null;
    public ?string $file_name = null;
    public ?Image $image = null;
    public ?VideoInfo $video = null;
    public ?string $waveform = null;
    /** @var string|int|null AssetStatus name */
    public string|int|null $status = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['asset_id', 'assetId', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', AssetKind::class]],
        ['url', 'url', 3, 'string', 'optional', null],
        ['content_type', 'contentType', 4, 'string', 'optional', null],
        ['size_bytes', 'sizeBytes', 5, 'int64', 'optional', null],
        ['file_name', 'fileName', 6, 'string', 'optional', null],
        ['image', 'image', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['video', 'video', 8, 'message', 'optional', ['message', VideoInfo::class]],
        ['waveform', 'waveform', 9, 'bytes', 'optional', null],
        ['status', 'status', 10, 'enum', 'optional', ['enum', AssetStatus::class]],
        ];
    }
}
