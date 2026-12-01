<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.RecentSearch`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RecentSearch extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.RecentSearch';

    public ?string $id = null;
    public ?string $query = null;
    /** @var string|int|null SearchKind name */
    public string|int|null $kind = null;
    public ?\DateTimeImmutable $searched_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['query', 'query', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', SearchKind::class]],
        ['searched_at', 'searchedAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
