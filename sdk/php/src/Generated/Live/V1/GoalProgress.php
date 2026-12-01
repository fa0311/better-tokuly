<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.GoalProgress`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GoalProgress extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.GoalProgress';

    public ?string $overlay_id = null;
    /** @var string|int|null GoalKind name */
    public string|int|null $kind = null;
    public ?string $title = null;
    public string|int|null $current = null;
    public string|int|null $target = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['overlay_id', 'overlayId', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', GoalKind::class]],
        ['title', 'title', 3, 'string', 'optional', null],
        ['current', 'current', 4, 'int64', 'optional', null],
        ['target', 'target', 5, 'int64', 'optional', null],
        ];
    }
}
