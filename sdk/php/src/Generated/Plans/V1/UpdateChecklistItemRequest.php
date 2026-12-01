<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.UpdateChecklistItemRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateChecklistItemRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.UpdateChecklistItemRequest';

    public ?string $item_id = null;
    public ?string $text = null;
    /** @var string|int|null ChecklistKind name */
    public string|int|null $kind = null;
    public ?bool $claimed = null;
    public ?bool $done = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['item_id', 'itemId', 1, 'string', 'optional', null],
        ['text', 'text', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', ChecklistKind::class]],
        ['claimed', 'claimed', 4, 'bool', 'optional', null],
        ['done', 'done', 5, 'bool', 'optional', null],
        ];
    }
}
