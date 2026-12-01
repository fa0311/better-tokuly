<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.CompleteUploadRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CompleteUploadRequest extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.CompleteUploadRequest';

    public ?string $upload_id = null;
    /** @var list<CompletedPart> */
    public array $parts = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['upload_id', 'uploadId', 1, 'string', 'optional', null],
        ['parts', 'parts', 2, 'message', 'repeated', ['message', CompletedPart::class]],
        ];
    }
}
