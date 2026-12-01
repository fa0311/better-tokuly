<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.AuditEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AuditEntry extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.AuditEntry';

    public ?string $id = null;
    public ?UserSummary $actor = null;
    public ?string $action = null;
    public ?string $target_type = null;
    public ?string $target_id = null;
    public ?UserSummary $target_user = null;
    public ?bool $target_withheld = null;
    public ?string $reason = null;
    public ?string $before_json = null;
    public ?string $after_json = null;
    public ?string $ip = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['actor', 'actor', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['action', 'action', 3, 'string', 'optional', null],
        ['target_type', 'targetType', 4, 'string', 'optional', null],
        ['target_id', 'targetId', 5, 'string', 'optional', null],
        ['target_user', 'targetUser', 6, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['target_withheld', 'targetWithheld', 12, 'bool', 'optional', null],
        ['reason', 'reason', 7, 'string', 'optional', null],
        ['before_json', 'beforeJson', 8, 'string', 'optional', null],
        ['after_json', 'afterJson', 9, 'string', 'optional', null],
        ['ip', 'ip', 10, 'string', 'optional', null],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
