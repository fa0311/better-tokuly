<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ListAuditLogRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListAuditLogRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ListAuditLogRequest';

    public ?PageRequest $page = null;
    public ?string $actor_id = null;
    public ?string $action = null;
    public ?string $target_type = null;
    public ?string $target_id = null;
    public ?string $target_user_id = null;
    public ?\DateTimeImmutable $since = null;
    public ?\DateTimeImmutable $until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['actor_id', 'actorId', 2, 'string', 'optional', null],
        ['action', 'action', 3, 'string', 'optional', null],
        ['target_type', 'targetType', 4, 'string', 'optional', null],
        ['target_id', 'targetId', 5, 'string', 'optional', null],
        ['target_user_id', 'targetUserId', 6, 'string', 'optional', null],
        ['since', 'since', 7, 'message', 'optional', 'timestamp'],
        ['until', 'until', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
