<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.PayoutRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PayoutRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.PayoutRequest';

    public ?string $id = null;
    /** @var string|int|null PayoutStatus name */
    public string|int|null $status = null;
    public string|int|null $coins = null;
    public string|int|null $payout_minor = null;
    public ?string $currency = null;
    /** @var string|int|null PayoutMethod name */
    public string|int|null $method = null;
    public ?string $destination = null;
    public ?string $note = null;
    public ?string $review_note = null;
    public ?string $payment_reference = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $reviewed_at = null;
    public ?\DateTimeImmutable $paid_at = null;
    public ?UserSummary $user = null;
    public ?UserSummary $reviewer = null;
    public ?bool $user_suspended = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', PayoutStatus::class]],
        ['coins', 'coins', 3, 'int64', 'optional', null],
        ['payout_minor', 'payoutMinor', 4, 'int64', 'optional', null],
        ['currency', 'currency', 5, 'string', 'optional', null],
        ['method', 'method', 6, 'enum', 'optional', ['enum', PayoutMethod::class]],
        ['destination', 'destination', 7, 'string', 'optional', null],
        ['note', 'note', 8, 'string', 'optional', null],
        ['review_note', 'reviewNote', 9, 'string', 'optional', null],
        ['payment_reference', 'paymentReference', 10, 'string', 'optional', null],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ['reviewed_at', 'reviewedAt', 12, 'message', 'optional', 'timestamp'],
        ['paid_at', 'paidAt', 13, 'message', 'optional', 'timestamp'],
        ['user', 'user', 14, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['reviewer', 'reviewer', 15, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['user_suspended', 'userSuspended', 16, 'bool', 'optional', null],
        ];
    }
}
