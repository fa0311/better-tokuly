<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.TrustedSubmitter`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TrustedSubmitter extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.TrustedSubmitter';

    public ?UserSummary $user = null;
    public ?\DateTimeImmutable $trusted_at = null;
    public ?UserSummary $trusted_by = null;
    public ?int $approved_count = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['trusted_at', 'trustedAt', 2, 'message', 'optional', 'timestamp'],
        ['trusted_by', 'trustedBy', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['approved_count', 'approvedCount', 4, 'int32', 'optional', null],
        ];
    }
}
