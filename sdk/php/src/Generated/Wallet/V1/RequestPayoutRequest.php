<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.RequestPayoutRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RequestPayoutRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.RequestPayoutRequest';

    public string|int|null $coins = null;
    /** @var string|int|null PayoutMethod name */
    public string|int|null $method = null;
    public ?string $destination = null;
    public ?string $note = null;
    public ?string $idempotency_key = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['coins', 'coins', 1, 'int64', 'optional', null],
        ['method', 'method', 2, 'enum', 'optional', ['enum', PayoutMethod::class]],
        ['destination', 'destination', 3, 'string', 'optional', null],
        ['note', 'note', 4, 'string', 'optional', null],
        ['idempotency_key', 'idempotencyKey', 5, 'string', 'optional', null],
        ];
    }
}
