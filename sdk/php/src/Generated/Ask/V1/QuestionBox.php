<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.QuestionBox`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class QuestionBox extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.QuestionBox';

    public ?UserSummary $owner = null;
    public ?bool $open = null;
    public ?string $prompt = null;
    /** @var string|int|null AskerAudience name */
    public string|int|null $audience = null;
    public ?bool $allow_signed = null;
    public ?bool $allow_images = null;
    public ?bool $can_ask = null;
    public ?string $share_url = null;
    public ?int $answer_count = null;
    public ?bool $anonymous_available = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['owner', 'owner', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['open', 'open', 2, 'bool', 'optional', null],
        ['prompt', 'prompt', 3, 'string', 'optional', null],
        ['audience', 'audience', 4, 'enum', 'optional', ['enum', AskerAudience::class]],
        ['allow_signed', 'allowSigned', 5, 'bool', 'optional', null],
        ['allow_images', 'allowImages', 6, 'bool', 'optional', null],
        ['can_ask', 'canAsk', 7, 'bool', 'optional', null],
        ['share_url', 'shareUrl', 8, 'string', 'optional', null],
        ['answer_count', 'answerCount', 9, 'int32', 'optional', null],
        ['anonymous_available', 'anonymousAvailable', 10, 'bool', 'optional', null],
        ];
    }
}
