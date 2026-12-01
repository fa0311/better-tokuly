<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.LedgerEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class LedgerEntry extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.LedgerEntry';

    public ?string $id = null;
    /** @var string|int|null EntryKind name */
    public string|int|null $kind = null;
    public ?string $reason = null;
    public ?string $description = null;
    public string|int|null $coins_delta = null;
    public string|int|null $earnings_delta = null;
    public string|int|null $amount = null;
    public string|int|null $fee = null;
    public ?UserSummary $counterpart = null;
    public ?bool $refunded = null;
    public ?string $refund_of_entry_id = null;
    public ?string $memo_json = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $counterpart_hidden = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', EntryKind::class]],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ['description', 'description', 4, 'string', 'optional', null],
        ['coins_delta', 'coinsDelta', 5, 'int64', 'optional', null],
        ['earnings_delta', 'earningsDelta', 6, 'int64', 'optional', null],
        ['amount', 'amount', 7, 'int64', 'optional', null],
        ['fee', 'fee', 8, 'int64', 'optional', null],
        ['counterpart', 'counterpart', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['refunded', 'refunded', 10, 'bool', 'optional', null],
        ['refund_of_entry_id', 'refundOfEntryId', 11, 'string', 'optional', null],
        ['memo_json', 'memoJson', 12, 'string', 'optional', null],
        ['created_at', 'createdAt', 13, 'message', 'optional', 'timestamp'],
        ['counterpart_hidden', 'counterpartHidden', 14, 'bool', 'optional', null],
        ];
    }
}
