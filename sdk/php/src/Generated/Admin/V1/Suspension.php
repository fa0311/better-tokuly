<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.Suspension`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Suspension extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.Suspension';

    public ?string $id = null;
    public ?string $reason = null;
    public ?UserSummary $moderator = null;
    public ?\DateTimeImmutable $started_at = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?bool $permanent = null;
    public ?string $case_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['reason', 'reason', 2, 'string', 'optional', null],
        ['moderator', 'moderator', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['started_at', 'startedAt', 4, 'message', 'optional', 'timestamp'],
        ['expires_at', 'expiresAt', 5, 'message', 'optional', 'timestamp'],
        ['permanent', 'permanent', 6, 'bool', 'optional', null],
        ['case_id', 'caseId', 7, 'string', 'optional', null],
        ];
    }
}
