<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.media.v1.GetUploadPartsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetUploadPartsResponse extends Message
{
    public const FULL_NAME = 'tokuly.media.v1.GetUploadPartsResponse';

    /** @var list<UploadPart> */
    public array $parts = [];
    /** @var list<int> */
    public array $completed_part_numbers = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['parts', 'parts', 1, 'message', 'repeated', ['message', UploadPart::class]],
        ['completed_part_numbers', 'completedPartNumbers', 2, 'int32', 'repeated', null],
        ];
    }
}
