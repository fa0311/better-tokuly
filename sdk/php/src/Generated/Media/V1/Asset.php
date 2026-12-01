<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.Asset`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Asset extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.Asset';

    public ?string $id = null;
    public ?string $owner_id = null;
    /** @var string|int|null AssetPurpose name */
    public string|int|null $purpose = null;
    /** @var string|int|null AssetKind name */
    public string|int|null $kind = null;
    /** @var string|int|null AssetStatus name */
    public string|int|null $status = null;
    public ?string $content_type = null;
    public string|int|null $size_bytes = null;
    public ?string $file_name = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $progress = null;
    public ?string $error = null;
    public ?string $url = null;
    public ?Image $image = null;
    public ?VideoInfo $video = null;
    public ?string $waveform = null;
    public ?int $max_duration_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner_id', 'ownerId', 2, 'string', 'optional', null],
        ['purpose', 'purpose', 3, 'enum', 'optional', ['enum', AssetPurpose::class]],
        ['kind', 'kind', 4, 'enum', 'optional', ['enum', AssetKind::class]],
        ['status', 'status', 5, 'enum', 'optional', ['enum', AssetStatus::class]],
        ['content_type', 'contentType', 6, 'string', 'optional', null],
        ['size_bytes', 'sizeBytes', 7, 'int64', 'optional', null],
        ['file_name', 'fileName', 8, 'string', 'optional', null],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ['progress', 'progress', 10, 'int32', 'optional', null],
        ['error', 'error', 11, 'string', 'optional', null],
        ['url', 'url', 12, 'string', 'optional', null],
        ['image', 'image', 13, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['video', 'video', 14, 'message', 'optional', ['message', VideoInfo::class]],
        ['waveform', 'waveform', 15, 'bytes', 'optional', null],
        ['max_duration_seconds', 'maxDurationSeconds', 16, 'int32', 'optional', null],
        ];
    }
}
