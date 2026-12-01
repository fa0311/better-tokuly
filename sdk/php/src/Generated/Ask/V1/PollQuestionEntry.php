<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.PollQuestionEntry`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PollQuestionEntry extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.PollQuestionEntry';

    public ?PollQuestion $question = null;
    public ?bool $enabled = null;
    public ?bool $built_in = null;
    public string|int|null $use_count = null;
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['question', 'question', 1, 'message', 'optional', ['message', PollQuestion::class]],
        ['enabled', 'enabled', 2, 'bool', 'optional', null],
        ['built_in', 'builtIn', 3, 'bool', 'optional', null],
        ['use_count', 'useCount', 4, 'int64', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ];
    }
}
