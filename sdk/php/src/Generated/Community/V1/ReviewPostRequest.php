<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.community.v1.ReviewPostRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReviewPostRequest extends Message
{
    public const FULL_NAME = 'tokuly.community.v1.ReviewPostRequest';

    public ?PostRef $post = null;
    /** @var string|int|null ReviewDecision name */
    public string|int|null $decision = null;
    public ?string $reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['post', 'post', 1, 'message', 'optional', ['message', PostRef::class]],
        ['decision', 'decision', 2, 'enum', 'optional', ['enum', ReviewDecision::class]],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ];
    }
}
