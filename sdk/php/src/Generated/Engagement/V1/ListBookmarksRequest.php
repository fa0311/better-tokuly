<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;
use Tokuly\Sdk\Generated\Common\V1\SubjectType;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ListBookmarksRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListBookmarksRequest extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ListBookmarksRequest';

    public ?string $collection_id = null;
    /** @var string|int|null SubjectType name */
    public string|int|null $subject_type = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['collection_id', 'collectionId', 1, 'string', 'optional', null],
        ['subject_type', 'subjectType', 2, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\SubjectType::class]],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
