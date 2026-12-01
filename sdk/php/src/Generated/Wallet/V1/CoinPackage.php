<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.CoinPackage`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CoinPackage extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.CoinPackage';

    public ?string $id = null;
    public ?string $sku = null;
    public string|int|null $coins = null;
    public string|int|null $bonus_coins = null;
    public string|int|null $price_minor = null;
    public ?string $currency = null;
    /** @var string|int|null PackageBadge name */
    public string|int|null $badge = null;
    public ?int $sort_order = null;
    public ?bool $active = null;
    public ?\DateTimeImmutable $available_from = null;
    public ?\DateTimeImmutable $available_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['sku', 'sku', 2, 'string', 'optional', null],
        ['coins', 'coins', 3, 'int64', 'optional', null],
        ['bonus_coins', 'bonusCoins', 4, 'int64', 'optional', null],
        ['price_minor', 'priceMinor', 5, 'int64', 'optional', null],
        ['currency', 'currency', 6, 'string', 'optional', null],
        ['badge', 'badge', 7, 'enum', 'optional', ['enum', PackageBadge::class]],
        ['sort_order', 'sortOrder', 8, 'int32', 'optional', null],
        ['active', 'active', 9, 'bool', 'optional', null],
        ['available_from', 'availableFrom', 10, 'message', 'optional', 'timestamp'],
        ['available_until', 'availableUntil', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
