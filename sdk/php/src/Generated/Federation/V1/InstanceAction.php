<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.InstanceAction`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class InstanceAction extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.InstanceAction';

    public ?string $id = null;
    public ?string $host = null;
    /** @var string|int|null InstancePolicy name */
    public string|int|null $policy_before = null;
    /** @var string|int|null InstancePolicy name */
    public string|int|null $policy_after = null;
    public ?string $reason = null;
    public ?UserSummary $staff = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['host', 'host', 2, 'string', 'optional', null],
        ['policy_before', 'policyBefore', 3, 'enum', 'optional', ['enum', InstancePolicy::class]],
        ['policy_after', 'policyAfter', 4, 'enum', 'optional', ['enum', InstancePolicy::class]],
        ['reason', 'reason', 5, 'string', 'optional', null],
        ['staff', 'staff', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
