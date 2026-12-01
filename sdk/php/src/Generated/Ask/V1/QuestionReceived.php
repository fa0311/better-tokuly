<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.QuestionReceived`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class QuestionReceived extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.QuestionReceived';

    public ?Question $question = null;
    public ?InboxCounts $counts = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['question', 'question', 1, 'message', 'optional', ['message', Question::class]],
        ['counts', 'counts', 2, 'message', 'optional', ['message', InboxCounts::class]],
        ];
    }
}
