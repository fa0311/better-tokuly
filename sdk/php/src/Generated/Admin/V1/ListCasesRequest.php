<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;
use Tokuly\Sdk\Generated\Common\V1\SubjectType;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.ListCasesRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListCasesRequest extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.ListCasesRequest';

    public ?PageRequest $page = null;
    /** @var string|int|null CaseStatus name */
    public string|int|null $status = null;
    /** @var string|int|null AssigneeFilter name */
    public string|int|null $assignee = null;
    public ?string $assignee_id = null;
    /** @var string|int|null SubjectType name */
    public string|int|null $subject_type = null;
    /** @var string|int|null ReportCategory name */
    public string|int|null $category = null;
    public ?string $owner_id = null;
    /** @var string|int|null CaseSort name */
    public string|int|null $sort = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['status', 'status', 2, 'enum', 'optional', ['enum', CaseStatus::class]],
        ['assignee', 'assignee', 3, 'enum', 'optional', ['enum', AssigneeFilter::class]],
        ['assignee_id', 'assigneeId', 4, 'string', 'optional', null],
        ['subject_type', 'subjectType', 5, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\SubjectType::class]],
        ['category', 'category', 6, 'enum', 'optional', ['enum', ReportCategory::class]],
        ['owner_id', 'ownerId', 7, 'string', 'optional', null],
        ['sort', 'sort', 8, 'enum', 'optional', ['enum', CaseSort::class]],
        ];
    }
}
