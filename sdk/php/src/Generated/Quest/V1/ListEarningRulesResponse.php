<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Quest\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.quest.v1.ListEarningRulesResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ListEarningRulesResponse extends Message
{
    public const FULL_NAME = 'tokuly.quest.v1.ListEarningRulesResponse';

    /** @var list<XpSource> */
    public array $sources = [];
    /** @var list<EarningRule> */
    public array $rules = [];
    public ?LevelCurve $curve = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['sources', 'sources', 1, 'message', 'repeated', ['message', XpSource::class]],
        ['rules', 'rules', 2, 'message', 'repeated', ['message', EarningRule::class]],
        ['curve', 'curve', 3, 'message', 'optional', ['message', LevelCurve::class]],
        ];
    }
}
