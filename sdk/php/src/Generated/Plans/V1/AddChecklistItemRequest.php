<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.AddChecklistItemRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AddChecklistItemRequest extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.AddChecklistItemRequest';

    public ?string $plan_id = null;
    /** @var string|int|null ChecklistKind name */
    public string|int|null $kind = null;
    public ?string $text = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['plan_id', 'planId', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', ChecklistKind::class]],
        ['text', 'text', 3, 'string', 'optional', null],
        ];
    }
}
