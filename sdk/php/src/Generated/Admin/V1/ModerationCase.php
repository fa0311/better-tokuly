<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ModerationCase`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ModerationCase extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ModerationCase';

    public ?string $id = null;
    public ?SubjectRef $subject = null;
    public ?string $subject_title = null;
    public ?string $subject_path = null;
    public ?UserSummary $subject_owner = null;
    /** @var string|int|null CaseStatus name */
    public string|int|null $status = null;
    public ?int $report_count = null;
    /** @var list<string|int> */
    public array $categories = [];
    public ?UserSummary $assignee = null;
    public ?\DateTimeImmutable $assigned_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $last_reported_at = null;
    /** @var string|int|null ModerationActionKind name */
    public string|int|null $resolution = null;
    public ?bool $content_removed = null;
    public ?string $resolution_reason = null;
    public ?UserSummary $resolved_by = null;
    public ?\DateTimeImmutable $resolved_at = null;
    public ?bool $owner_withheld = null;
    public ?bool $conflict_of_interest = null;
    public ?bool $about_you = null;
    public ?string $reported_content = null;
    public ?CaseSubject $current_subject = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['subject', 'subject', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['subject_title', 'subjectTitle', 3, 'string', 'optional', null],
        ['subject_path', 'subjectPath', 4, 'string', 'optional', null],
        ['subject_owner', 'subjectOwner', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['status', 'status', 6, 'enum', 'optional', ['enum', CaseStatus::class]],
        ['report_count', 'reportCount', 7, 'int32', 'optional', null],
        ['categories', 'categories', 8, 'enum', 'repeated', ['enum', ReportCategory::class]],
        ['assignee', 'assignee', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['assigned_at', 'assignedAt', 10, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 11, 'message', 'optional', 'timestamp'],
        ['last_reported_at', 'lastReportedAt', 12, 'message', 'optional', 'timestamp'],
        ['resolution', 'resolution', 13, 'enum', 'optional', ['enum', ModerationActionKind::class]],
        ['content_removed', 'contentRemoved', 14, 'bool', 'optional', null],
        ['resolution_reason', 'resolutionReason', 15, 'string', 'optional', null],
        ['resolved_by', 'resolvedBy', 16, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['resolved_at', 'resolvedAt', 17, 'message', 'optional', 'timestamp'],
        ['owner_withheld', 'ownerWithheld', 18, 'bool', 'optional', null],
        ['conflict_of_interest', 'conflictOfInterest', 19, 'bool', 'optional', null],
        ['about_you', 'aboutYou', 20, 'bool', 'optional', null],
        ['reported_content', 'reportedContent', 21, 'string', 'optional', null],
        ['current_subject', 'currentSubject', 22, 'message', 'optional', ['message', CaseSubject::class]],
        ];
    }
}
