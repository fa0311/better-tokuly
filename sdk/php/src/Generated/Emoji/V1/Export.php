<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.Export`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Export extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.Export';

    public ?string $id = null;
    /** @var string|int|null ExportStatus name */
    public string|int|null $status = null;
    public ?bool $by_category = null;
    public ?string $category = null;
    public ?int $emoji_count = null;
    public string|int|null $size_bytes = null;
    public ?string $download_url = null;
    public ?string $error = null;
    public ?UserSummary $requested_by = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $completed_at = null;
    public ?\DateTimeImmutable $expires_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['status', 'status', 2, 'enum', 'optional', ['enum', ExportStatus::class]],
        ['by_category', 'byCategory', 3, 'bool', 'optional', null],
        ['category', 'category', 4, 'string', 'optional', null],
        ['emoji_count', 'emojiCount', 5, 'int32', 'optional', null],
        ['size_bytes', 'sizeBytes', 6, 'int64', 'optional', null],
        ['download_url', 'downloadUrl', 7, 'string', 'optional', null],
        ['error', 'error', 8, 'string', 'optional', null],
        ['requested_by', 'requestedBy', 9, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['completed_at', 'completedAt', 11, 'message', 'optional', 'timestamp'],
        ['expires_at', 'expiresAt', 12, 'message', 'optional', 'timestamp'],
        ];
    }
}
