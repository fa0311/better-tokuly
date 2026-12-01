<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\StampRef;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.Answer`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Answer extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.Answer';

    public ?string $text = null;
    public ?Image $image = null;
    public ?StampRef $stamp = null;
    /** @var string|int|null AnswerAudience name */
    public string|int|null $audience = null;
    public ?\DateTimeImmutable $answered_at = null;
    public ?\DateTimeImmutable $edited_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['text', 'text', 1, 'string', 'optional', null],
        ['image', 'image', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['stamp', 'stamp', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\StampRef::class]],
        ['audience', 'audience', 4, 'enum', 'optional', ['enum', AnswerAudience::class]],
        ['answered_at', 'answeredAt', 5, 'message', 'optional', 'timestamp'],
        ['edited_at', 'editedAt', 6, 'message', 'optional', 'timestamp'],
        ];
    }
}
