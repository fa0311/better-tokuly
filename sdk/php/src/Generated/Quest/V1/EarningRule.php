<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\LocalizedText;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.EarningRule`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EarningRule extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.EarningRule';

    public ?string $key = null;
    public ?string $source = null;
    public ?LocalizedText $text = null;
    public ?int $xp = null;
    public ?LocalizedText $per_unit = null;
    public ?bool $counts_for_streak = null;
    public ?bool $live = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['key', 'key', 1, 'string', 'optional', null],
        ['source', 'source', 2, 'string', 'optional', null],
        ['text', 'text', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['xp', 'xp', 4, 'int32', 'optional', null],
        ['per_unit', 'perUnit', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\LocalizedText::class]],
        ['counts_for_streak', 'countsForStreak', 6, 'bool', 'optional', null],
        ['live', 'live', 7, 'bool', 'optional', null],
        ];
    }
}
