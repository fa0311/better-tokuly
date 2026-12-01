<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.ReactionRules`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ReactionRules extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.ReactionRules';

    public ?bool $emoji = null;
    public ?bool $multiple = null;
    public ?int $max_per_person = null;
    public ?int $max_distinct_emoji = null;
    public ?bool $custom_emoji = null;
    public ?bool $sensitive_emoji = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['emoji', 'emoji', 1, 'bool', 'optional', null],
        ['multiple', 'multiple', 2, 'bool', 'optional', null],
        ['max_per_person', 'maxPerPerson', 3, 'int32', 'optional', null],
        ['max_distinct_emoji', 'maxDistinctEmoji', 4, 'int32', 'optional', null],
        ['custom_emoji', 'customEmoji', 5, 'bool', 'optional', null],
        ['sensitive_emoji', 'sensitiveEmoji', 6, 'bool', 'optional', null],
        ];
    }
}
