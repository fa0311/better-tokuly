<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.Purchase`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Purchase extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.Purchase';

    public ?string $id = null;
    /** @var string|int|null PurchaseStatus name */
    public string|int|null $status = null;
    public ?string $package_id = null;
    public ?string $sku = null;
    public string|int|null $coins = null;
    public string|int|null $bonus_coins = null;
    public string|int|null $price_minor = null;
    public ?string $currency = null;
    public ?string $provider = null;
    public ?string $checkout_url = null;
    public ?string $failure_reason = null;
    public ?string $entry_id = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $completed_at = null;
    public ?\DateTimeImmutable $expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', PurchaseStatus::class]],
        ['package_id', 'packageId', 3, 'string', 'optional', null],
        ['sku', 'sku', 4, 'string', 'optional', null],
        ['coins', 'coins', 5, 'int64', 'optional', null],
        ['bonus_coins', 'bonusCoins', 6, 'int64', 'optional', null],
        ['price_minor', 'priceMinor', 7, 'int64', 'optional', null],
        ['currency', 'currency', 8, 'string', 'optional', null],
        ['provider', 'provider', 9, 'string', 'optional', null],
        ['checkout_url', 'checkoutUrl', 10, 'string', 'optional', null],
        ['failure_reason', 'failureReason', 11, 'string', 'optional', null],
        ['entry_id', 'entryId', 12, 'string', 'optional', null],
        ['created_at', 'createdAt', 13, 'message', 'optional', 'timestamp'],
        ['completed_at', 'completedAt', 14, 'message', 'optional', 'timestamp'],
        ['expires_at', 'expiresAt', 15, 'message', 'optional', 'timestamp'],
        ];
    }
}
