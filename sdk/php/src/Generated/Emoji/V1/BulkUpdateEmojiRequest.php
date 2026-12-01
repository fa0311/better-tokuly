<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.BulkUpdateEmojiRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class BulkUpdateEmojiRequest extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.BulkUpdateEmojiRequest';

    /** @var list<string> */
    public array $emoji_ids = [];
    public ?string $set_category = null;
    public ?AliasList $add_aliases = null;
    public ?AliasList $remove_aliases = null;
    public ?AliasList $set_aliases = null;
    public ?string $set_license = null;
    public ?bool $set_sensitive = null;
    public ?bool $set_local_only = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['emoji_ids', 'emojiIds', 1, 'string', 'repeated', null],
        ['set_category', 'setCategory', 2, 'string', 'optional', null],
        ['add_aliases', 'addAliases', 3, 'message', 'optional', ['message', AliasList::class]],
        ['remove_aliases', 'removeAliases', 4, 'message', 'optional', ['message', AliasList::class]],
        ['set_aliases', 'setAliases', 5, 'message', 'optional', ['message', AliasList::class]],
        ['set_license', 'setLicense', 6, 'string', 'optional', null],
        ['set_sensitive', 'setSensitive', 7, 'bool', 'optional', null],
        ['set_local_only', 'setLocalOnly', 8, 'bool', 'optional', null],
        ];
    }
}
