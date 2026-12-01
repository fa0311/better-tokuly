<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.Import`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Import extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.Import';

    public ?string $id = null;
    /** @var string|int|null ImportStatus name */
    public string|int|null $status = null;
    /** @var string|int|null ImportConflictPolicy name */
    public string|int|null $on_conflict = null;
    public ?string $category = null;
    public ?string $source_host = null;
    public ?int $total_count = null;
    public ?int $imported_count = null;
    public ?int $skipped_count = null;
    public ?int $failed_count = null;
    public ?string $error = null;
    public ?UserSummary $requested_by = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $completed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', ImportStatus::class]],
        ['on_conflict', 'onConflict', 3, 'enum', 'optional', ['enum', ImportConflictPolicy::class]],
        ['category', 'category', 4, 'string', 'optional', null],
        ['source_host', 'sourceHost', 5, 'string', 'optional', null],
        ['total_count', 'totalCount', 6, 'int32', 'optional', null],
        ['imported_count', 'importedCount', 7, 'int32', 'optional', null],
        ['skipped_count', 'skippedCount', 8, 'int32', 'optional', null],
        ['failed_count', 'failedCount', 9, 'int32', 'optional', null],
        ['error', 'error', 10, 'string', 'optional', null],
        ['requested_by', 'requestedBy', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 12, 'message', 'optional', 'timestamp'],
        ['completed_at', 'completedAt', 13, 'message', 'optional', 'timestamp'],
        ];
    }
}
