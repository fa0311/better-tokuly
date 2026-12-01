<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.CreateUploadResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateUploadResponse extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.CreateUploadResponse';

    public ?string $asset_id = null;
    public ?string $upload_id = null;
    public ?string $put_url = null;
    /** @var array<string,string> */
    public array $put_headers = [];
    public string|int|null $part_size_bytes = null;
    public ?int $part_count = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?int $max_duration_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['asset_id', 'assetId', 1, 'string', 'optional', null],
        ['upload_id', 'uploadId', 2, 'string', 'optional', null],
        ['put_url', 'putUrl', 3, 'string', 'optional', null],
        ['put_headers', 'putHeaders', 4, 'message', 'repeated', ['map', 'string', 'string', null]],
        ['part_size_bytes', 'partSizeBytes', 5, 'int64', 'optional', null],
        ['part_count', 'partCount', 6, 'int32', 'optional', null],
        ['expires_at', 'expiresAt', 7, 'message', 'optional', 'timestamp'],
        ['max_duration_seconds', 'maxDurationSeconds', 8, 'int32', 'optional', null],
        ];
    }
}
