<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\SubjectRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.Report`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Report extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.Report';

    public ?string $id = null;
    public ?SubjectRef $subject = null;
    public ?string $subject_title = null;
    public ?string $subject_path = null;
    /** @var string|int|null ReportCategory name */
    public string|int|null $category = null;
    public ?string $text = null;
    /** @var string|int|null ReportStatus name */
    public string|int|null $status = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $resolved_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['subject', 'subject', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\SubjectRef::class]],
        ['subject_title', 'subjectTitle', 3, 'string', 'optional', null],
        ['subject_path', 'subjectPath', 4, 'string', 'optional', null],
        ['category', 'category', 5, 'enum', 'optional', ['enum', ReportCategory::class]],
        ['text', 'text', 6, 'string', 'optional', null],
        ['status', 'status', 7, 'enum', 'optional', ['enum', ReportStatus::class]],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ['resolved_at', 'resolvedAt', 9, 'message', 'optional', 'timestamp'],
        ];
    }
}
