<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.moments.v1.PromptRegion`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PromptRegion extends Message
{
    public const FULL_NAME = 'tokuly.moments.v1.PromptRegion';

    public ?string $region = null;
    public ?string $date = null;
    public ?\DateTimeImmutable $sent_at = null;
    public ?string $sent_by = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['region', 'region', 1, 'string', 'optional', null],
        ['date', 'date', 2, 'string', 'optional', null],
        ['sent_at', 'sentAt', 3, 'message', 'optional', 'timestamp'],
        ['sent_by', 'sentBy', 4, 'string', 'optional', null],
        ];
    }
}
