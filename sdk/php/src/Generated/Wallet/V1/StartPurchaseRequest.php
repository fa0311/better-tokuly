<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.StartPurchaseRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class StartPurchaseRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.StartPurchaseRequest';

    public ?string $package_id = null;
    public ?string $provider = null;
    public ?string $idempotency_key = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['package_id', 'packageId', 1, 'string', 'optional', null],
        ['provider', 'provider', 2, 'string', 'optional', null],
        ['idempotency_key', 'idempotencyKey', 3, 'string', 'optional', null],
        ];
    }
}
