<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.InspectQuestionResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class InspectQuestionResponse extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.InspectQuestionResponse';

    public ?SenderRecord $record = null;
    public ?string $text = null;
    public ?Image $image = null;
    /** @var string|int|null QuestionFolder name */
    public string|int|null $folder = null;
    public ?Answer $answer = null;
    public ?\DateTimeImmutable $removed_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['record', 'record', 1, 'message', 'optional', ['message', SenderRecord::class]],
        ['text', 'text', 2, 'string', 'optional', null],
        ['image', 'image', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['folder', 'folder', 4, 'enum', 'optional', ['enum', QuestionFolder::class]],
        ['answer', 'answer', 5, 'message', 'optional', ['message', Answer::class]],
        ['removed_at', 'removedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
