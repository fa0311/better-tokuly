<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.SuggestRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SuggestRequest extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.SuggestRequest';

    public ?string $query = null;
    /** @var string|int|null SearchKind name */
    public string|int|null $kind = null;
    public ?int $hit_limit = null;
    public ?int $completion_limit = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['query', 'query', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', SearchKind::class]],
        ['hit_limit', 'hitLimit', 3, 'int32', 'optional', null],
        ['completion_limit', 'completionLimit', 4, 'int32', 'optional', null],
        ];
    }
}
