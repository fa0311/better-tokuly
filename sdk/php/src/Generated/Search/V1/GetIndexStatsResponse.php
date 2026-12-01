<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Search\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.search.v1.GetIndexStatsResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetIndexStatsResponse extends Message
{
    public const FULL_NAME = 'tokuly.search.v1.GetIndexStatsResponse';

    /** @var list<IndexStats> */
    public array $indexes = [];
    public ?bool $healthy = null;
    public ?string $engine_version = null;
    public string|int|null $database_size_bytes = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['indexes', 'indexes', 1, 'message', 'repeated', ['message', IndexStats::class]],
        ['healthy', 'healthy', 2, 'bool', 'optional', null],
        ['engine_version', 'engineVersion', 3, 'string', 'optional', null],
        ['database_size_bytes', 'databaseSizeBytes', 4, 'int64', 'optional', null],
        ];
    }
}
