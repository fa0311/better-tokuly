<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.Adjustment`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Adjustment extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.Adjustment';

    public ?string $id = null;
    public ?UserSummary $user = null;
    public ?UserSummary $admin = null;
    /** @var string|int|null LedgerAccount name */
    public string|int|null $account = null;
    public string|int|null $delta = null;
    public ?string $reason = null;
    public ?string $entry_id = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['admin', 'admin', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['account', 'account', 4, 'enum', 'optional', ['enum', LedgerAccount::class]],
        ['delta', 'delta', 5, 'int64', 'optional', null],
        ['reason', 'reason', 6, 'string', 'optional', null],
        ['entry_id', 'entryId', 7, 'string', 'optional', null],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
