<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.InspectPromptResponseResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class InspectPromptResponseResponse extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.InspectPromptResponseResponse';

    public ?SenderRecord $record = null;
    public ?string $text = null;
    public ?string $prompt_id = null;
    public ?string $prompt_text = null;
    public ?bool $published = null;
    public ?bool $held = null;
    public ?\DateTimeImmutable $removed_at = null;
    public ?Image $image = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['record', 'record', 1, 'message', 'optional', ['message', SenderRecord::class]],
        ['text', 'text', 2, 'string', 'optional', null],
        ['prompt_id', 'promptId', 3, 'string', 'optional', null],
        ['prompt_text', 'promptText', 4, 'string', 'optional', null],
        ['published', 'published', 5, 'bool', 'optional', null],
        ['held', 'held', 6, 'bool', 'optional', null],
        ['removed_at', 'removedAt', 7, 'message', 'optional', 'timestamp'],
        ['image', 'image', 8, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ];
    }
}
