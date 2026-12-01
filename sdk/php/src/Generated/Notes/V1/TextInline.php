<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.TextInline`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class TextInline extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.TextInline';

    public ?string $text = null;
    public ?TextSpan $span = null;
    public ?string $code = null;
    public ?TextLink $link = null;
    public ?TextMention $mention = null;
    public ?TextHashtag $hashtag = null;
    public ?TextEmoji $emoji = null;
    public ?TextEffect $effect = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['text', 'text', 1, 'string', 'optional', null],
        ['span', 'span', 2, 'message', 'optional', ['message', TextSpan::class]],
        ['code', 'code', 3, 'string', 'optional', null],
        ['link', 'link', 4, 'message', 'optional', ['message', TextLink::class]],
        ['mention', 'mention', 5, 'message', 'optional', ['message', TextMention::class]],
        ['hashtag', 'hashtag', 6, 'message', 'optional', ['message', TextHashtag::class]],
        ['emoji', 'emoji', 7, 'message', 'optional', ['message', TextEmoji::class]],
        ['effect', 'effect', 8, 'message', 'optional', ['message', TextEffect::class]],
        ];
    }
}
