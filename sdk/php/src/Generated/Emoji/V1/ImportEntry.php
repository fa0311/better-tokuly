<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.ImportEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ImportEntry extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.ImportEntry';

    public ?string $source_name = null;
    public ?string $file_name = null;
    /** @var string|int|null ImportEntryStatus name */
    public string|int|null $status = null;
    public ?string $name = null;
    public ?string $reason = null;
    public ?string $emoji_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['source_name', 'sourceName', 1, 'string', 'optional', null],
        ['file_name', 'fileName', 2, 'string', 'optional', null],
        ['status', 'status', 3, 'enum', 'optional', ['enum', ImportEntryStatus::class]],
        ['name', 'name', 4, 'string', 'optional', null],
        ['reason', 'reason', 5, 'string', 'optional', null],
        ['emoji_id', 'emojiId', 6, 'string', 'optional', null],
        ];
    }
}
