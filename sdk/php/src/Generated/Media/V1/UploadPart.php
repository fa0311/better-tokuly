<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.UploadPart`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UploadPart extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.UploadPart';

    public ?int $part_number = null;
    public ?string $put_url = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['part_number', 'partNumber', 1, 'int32', 'optional', null],
        ['put_url', 'putUrl', 2, 'string', 'optional', null],
        ];
    }
}
