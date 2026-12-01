<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageRequest;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.ListPlansRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListPlansRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.ListPlansRequest';

    /** @var string|int|null PlanListFilter name */
    public string|int|null $filter = null;
    public ?bool $include_declined = null;
    public ?PageRequest $page = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['filter', 'filter', 1, 'enum', 'optional', ['enum', PlanListFilter::class]],
        ['include_declined', 'includeDeclined', 2, 'bool', 'optional', null],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageRequest::class]],
        ];
    }
}
