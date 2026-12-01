<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.AskEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AskEvent extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.AskEvent';

    public ?QuestionReceived $question_received = null;
    public ?QuestionAnswered $question_answered = null;
    public ?FlameReceived $flame_received = null;
    public ?PromptResponseReceived $prompt_response_received = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['question_received', 'questionReceived', 1, 'message', 'optional', ['message', QuestionReceived::class]],
        ['question_answered', 'questionAnswered', 2, 'message', 'optional', ['message', QuestionAnswered::class]],
        ['flame_received', 'flameReceived', 3, 'message', 'optional', ['message', FlameReceived::class]],
        ['prompt_response_received', 'promptResponseReceived', 4, 'message', 'optional', ['message', PromptResponseReceived::class]],
        ];
    }
}
