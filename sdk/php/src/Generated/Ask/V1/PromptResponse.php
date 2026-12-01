<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.PromptResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PromptResponse extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.PromptResponse';

    public ?string $id = null;
    public ?string $prompt_id = null;
    public ?string $text = null;
    public ?bool $anonymous = null;
    public ?UserSummary $responder = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $published = null;
    public ?\DateTimeImmutable $published_at = null;
    public ?bool $held = null;
    public ?bool $seen = null;
    public ?bool $sent_by_me = null;
    public ?Image $image = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['prompt_id', 'promptId', 2, 'string', 'optional', null],
        ['text', 'text', 3, 'string', 'optional', null],
        ['anonymous', 'anonymous', 4, 'bool', 'optional', null],
        ['responder', 'responder', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ['published', 'published', 7, 'bool', 'optional', null],
        ['published_at', 'publishedAt', 8, 'message', 'optional', 'timestamp'],
        ['held', 'held', 9, 'bool', 'optional', null],
        ['seen', 'seen', 10, 'bool', 'optional', null],
        ['sent_by_me', 'sentByMe', 11, 'bool', 'optional', null],
        ['image', 'image', 12, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ];
    }
}
