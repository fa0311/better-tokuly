<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.CreateUploadRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateUploadRequest extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.CreateUploadRequest';

    /** @var string|int|null AssetPurpose name */
    public string|int|null $purpose = null;
    public ?string $file_name = null;
    public ?string $content_type = null;
    public string|int|null $size_bytes = null;
    public ?string $sha256 = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['purpose', 'purpose', 1, 'enum', 'optional', ['enum', AssetPurpose::class]],
        ['file_name', 'fileName', 2, 'string', 'optional', null],
        ['content_type', 'contentType', 3, 'string', 'optional', null],
        ['size_bytes', 'sizeBytes', 4, 'int64', 'optional', null],
        ['sha256', 'sha256', 5, 'string', 'optional', null],
        ];
    }
}
