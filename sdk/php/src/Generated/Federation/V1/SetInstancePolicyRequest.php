<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.SetInstancePolicyRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetInstancePolicyRequest extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.SetInstancePolicyRequest';

    public ?string $host = null;
    /** @var string|int|null InstancePolicy name */
    public string|int|null $policy = null;
    public ?string $reason = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['host', 'host', 1, 'string', 'optional', null],
        ['policy', 'policy', 2, 'enum', 'optional', ['enum', InstancePolicy::class]],
        ['reason', 'reason', 3, 'string', 'optional', null],
        ];
    }
}
