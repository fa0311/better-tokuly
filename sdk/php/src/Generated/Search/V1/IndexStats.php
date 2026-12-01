<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.IndexStats`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class IndexStats extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.IndexStats';

    /** @var string|int|null SearchKind name */
    public string|int|null $kind = null;
    public ?string $index_uid = null;
    public ?bool $exists = null;
    public string|int|null $indexed_documents = null;
    public ?bool $indexing = null;
    public string|int|null $registered_documents = null;
    public string|int|null $pending_documents = null;
    public ?\DateTimeImmutable $last_changed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', SearchKind::class]],
        ['index_uid', 'indexUid', 2, 'string', 'optional', null],
        ['exists', 'exists', 3, 'bool', 'optional', null],
        ['indexed_documents', 'indexedDocuments', 4, 'int64', 'optional', null],
        ['indexing', 'indexing', 5, 'bool', 'optional', null],
        ['registered_documents', 'registeredDocuments', 6, 'int64', 'optional', null],
        ['pending_documents', 'pendingDocuments', 7, 'int64', 'optional', null],
        ['last_changed_at', 'lastChangedAt', 8, 'message', 'optional', 'timestamp'],
        ];
    }
}
