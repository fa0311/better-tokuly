<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Ask\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.ask.v1.UpdateSettingsRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateSettingsRequest extends Message
{
    public const FULL_NAME = 'tokuly.ask.v1.UpdateSettingsRequest';

    public ?bool $box_open = null;
    /** @var string|int|null AskerAudience name */
    public string|int|null $audience = null;
    public ?string $box_prompt = null;
    public ?bool $allow_signed = null;
    public ?bool $allow_images = null;
    public ?MutedWords $muted_words = null;
    public ?bool $in_polls = null;
    public ?bool $allow_hints = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['box_open', 'boxOpen', 1, 'bool', 'optional', null],
        ['audience', 'audience', 2, 'enum', 'optional', ['enum', AskerAudience::class]],
        ['box_prompt', 'boxPrompt', 3, 'string', 'optional', null],
        ['allow_signed', 'allowSigned', 4, 'bool', 'optional', null],
        ['allow_images', 'allowImages', 5, 'bool', 'optional', null],
        ['muted_words', 'mutedWords', 6, 'message', 'optional', ['message', MutedWords::class]],
        ['in_polls', 'inPolls', 7, 'bool', 'optional', null],
        ['allow_hints', 'allowHints', 8, 'bool', 'optional', null],
        ];
    }
}
