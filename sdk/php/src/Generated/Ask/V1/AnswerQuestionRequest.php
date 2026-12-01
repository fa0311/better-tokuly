<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.AnswerQuestionRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AnswerQuestionRequest extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.AnswerQuestionRequest';

    public ?string $question_id = null;
    public ?string $text = null;
    public ?string $image_asset_id = null;
    public ?string $stamp_id = null;
    /** @var string|int|null AnswerAudience name */
    public string|int|null $audience = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['question_id', 'questionId', 1, 'string', 'optional', null],
        ['text', 'text', 2, 'string', 'optional', null],
        ['image_asset_id', 'imageAssetId', 3, 'string', 'optional', null],
        ['stamp_id', 'stampId', 4, 'string', 'optional', null],
        ['audience', 'audience', 5, 'enum', 'optional', ['enum', AnswerAudience::class]],
        ];
    }
}
