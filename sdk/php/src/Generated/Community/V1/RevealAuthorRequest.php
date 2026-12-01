<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.RevealAuthorRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RevealAuthorRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.RevealAuthorRequest';

    public ?PostRef $post = null;
    public ?string $reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['post', 'post', 1, 'message', 'optional', ['message', PostRef::class]],
        ['reason', 'reason', 2, 'string', 'optional', null],
        ];
    }
}
