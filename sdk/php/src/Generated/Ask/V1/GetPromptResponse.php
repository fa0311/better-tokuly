<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\PageInfo;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.GetPromptResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetPromptResponse extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.GetPromptResponse';

    public ?Prompt $prompt = null;
    /** @var list<PromptResponse> */
    public array $responses = [];
    public ?PageInfo $page = null;
    public ?PromptResponse $my_response = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['prompt', 'prompt', 1, 'message', 'optional', ['message', Prompt::class]],
        ['responses', 'responses', 2, 'message', 'repeated', ['message', PromptResponse::class]],
        ['page', 'page', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\PageInfo::class]],
        ['my_response', 'myResponse', 4, 'message', 'optional', ['message', PromptResponse::class]],
        ];
    }
}
