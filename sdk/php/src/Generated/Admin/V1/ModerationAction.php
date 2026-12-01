<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ModerationAction`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ModerationAction extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ModerationAction';

    public ?string $id = null;
    /** @var string|int|null ModerationActionKind name */
    public string|int|null $kind = null;
    public ?UserSummary $moderator = null;
    public ?UserSummary $target_user = null;
    public ?SubjectRef $subject = null;
    public ?string $subject_title = null;
    public ?string $case_id = null;
    public ?string $reason = null;
    public ?string $note = null;
    public ?\DateTimeImmutable $expires_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $target_withheld = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', ModerationActionKind::class]],
        ['moderator', 'moderator', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['target_user', 'targetUser', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['subject', 'subject', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['subject_title', 'subjectTitle', 6, 'string', 'optional', null],
        ['case_id', 'caseId', 7, 'string', 'optional', null],
        ['reason', 'reason', 8, 'string', 'optional', null],
        ['note', 'note', 9, 'string', 'optional', null],
        ['expires_at', 'expiresAt', 10, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ['target_withheld', 'targetWithheld', 12, 'bool', 'optional', null],
        ];
    }
}
