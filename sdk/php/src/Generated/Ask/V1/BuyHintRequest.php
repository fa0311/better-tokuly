<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.BuyHintRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BuyHintRequest extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.BuyHintRequest';

    public ?string $flame_id = null;
    public ?string $idempotency_key = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['flame_id', 'flameId', 1, 'string', 'optional', null],
        ['idempotency_key', 'idempotencyKey', 2, 'string', 'optional', null],
        ];
    }
}
