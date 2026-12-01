<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.XpDay`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class XpDay extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.XpDay';

    public ?string $date = null;
    public ?int $xp = null;
    /** @var list<XpDaySource> */
    public array $sources = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['date', 'date', 1, 'string', 'optional', null],
        ['xp', 'xp', 2, 'int32', 'optional', null],
        ['sources', 'sources', 3, 'message', 'repeated', ['message', XpDaySource::class]],
        ];
    }
}
