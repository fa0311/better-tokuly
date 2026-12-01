<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.BlockSenderRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BlockSenderRequest extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.BlockSenderRequest';

    public ?string $question_id = null;
    public ?string $prompt_response_id = null;
    public ?string $flame_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['question_id', 'questionId', 1, 'string', 'optional', null],
        ['prompt_response_id', 'promptResponseId', 2, 'string', 'optional', null],
        ['flame_id', 'flameId', 3, 'string', 'optional', null],
        ];
    }
}
