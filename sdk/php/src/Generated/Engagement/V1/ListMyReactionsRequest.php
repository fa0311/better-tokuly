<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;
use Tokuly\Sdk\Generated\Common\V1\SubjectType;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ListMyReactionsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListMyReactionsRequest extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ListMyReactionsRequest';

    /** @var string|int|null SubjectType name */
    public string|int|null $subject_type = null;
    /** @var string|int|null ReactionKind name */
    public string|int|null $kind = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['subject_type', 'subjectType', 1, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\SubjectType::class]],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', ReactionKind::class]],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
