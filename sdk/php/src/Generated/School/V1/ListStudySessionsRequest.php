<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.school.v1.ListStudySessionsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListStudySessionsRequest extends Message
{
    public const FULL_NAME = 'tokuly.school.v1.ListStudySessionsRequest';

    public ?PageRequest $page = null;
    public ?string $subject_id = null;
    public ?string $from_date = null;
    public ?string $to_date = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['page', 'page', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ['subject_id', 'subjectId', 2, 'string', 'optional', null],
        ['from_date', 'fromDate', 3, 'string', 'optional', null],
        ['to_date', 'toDate', 4, 'string', 'optional', null],
        ];
    }
}
