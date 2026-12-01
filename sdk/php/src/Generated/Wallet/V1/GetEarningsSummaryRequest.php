<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.wallet.v1.GetEarningsSummaryRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetEarningsSummaryRequest extends Message
{
    public const FULL_NAME = 'tokuly.wallet.v1.GetEarningsSummaryRequest';

    public ?\DateTimeImmutable $from = null;
    public ?\DateTimeImmutable $to = null;
    /** @var string|int|null EarningsBucket name */
    public string|int|null $bucket = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['from', 'from', 1, 'message', 'optional', 'timestamp'],
        ['to', 'to', 2, 'message', 'optional', 'timestamp'],
        ['bucket', 'bucket', 3, 'enum', 'optional', ['enum', EarningsBucket::class]],
        ];
    }
}
