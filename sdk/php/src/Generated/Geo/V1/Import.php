<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Geo\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.geo.v1.Import`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Import extends Message
{
    public const FULL_NAME = 'tokuly.geo.v1.Import';

    public ?string $id = null;
    /** @var string|int|null ImportStatus name */
    public string|int|null $status = null;
    /** @var list<string|int> */
    public array $formats = [];
    public ?bool $shared = null;
    public ?string $file_name = null;
    public string|int|null $bytes_read = null;
    public string|int|null $bytes_total = null;
    public string|int|null $points_read = null;
    public string|int|null $points_used = null;
    public string|int|null $new_cell_count = null;
    public ?int $new_country_count = null;
    public ?int $new_admin1_count = null;
    public ?int $suggestion_count = null;
    public ?\DateTimeImmutable $oldest_at = null;
    public ?\DateTimeImmutable $newest_at = null;
    public ?string $error = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $finished_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', ImportStatus::class]],
        ['formats', 'formats', 3, 'enum', 'repeated', ['enum', ImportFormat::class]],
        ['shared', 'shared', 4, 'bool', 'optional', null],
        ['file_name', 'fileName', 5, 'string', 'optional', null],
        ['bytes_read', 'bytesRead', 6, 'int64', 'optional', null],
        ['bytes_total', 'bytesTotal', 7, 'int64', 'optional', null],
        ['points_read', 'pointsRead', 8, 'int64', 'optional', null],
        ['points_used', 'pointsUsed', 9, 'int64', 'optional', null],
        ['new_cell_count', 'newCellCount', 10, 'int64', 'optional', null],
        ['new_country_count', 'newCountryCount', 11, 'int32', 'optional', null],
        ['new_admin1_count', 'newAdmin1Count', 12, 'int32', 'optional', null],
        ['suggestion_count', 'suggestionCount', 13, 'int32', 'optional', null],
        ['oldest_at', 'oldestAt', 14, 'message', 'optional', 'timestamp'],
        ['newest_at', 'newestAt', 15, 'message', 'optional', 'timestamp'],
        ['error', 'error', 16, 'string', 'optional', null],
        ['created_at', 'createdAt', 17, 'message', 'optional', 'timestamp'],
        ['finished_at', 'finishedAt', 18, 'message', 'optional', 'timestamp'],
        ];
    }
}
