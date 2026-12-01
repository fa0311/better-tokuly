<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.UpdateSubmissionRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateSubmissionRequest extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.UpdateSubmissionRequest';

    public ?string $emoji_id = null;
    public ?string $name = null;
    public ?string $asset_id = null;
    public ?string $category = null;
    public ?AliasList $aliases = null;
    public ?string $license = null;
    public ?bool $sensitive = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['emoji_id', 'emojiId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['asset_id', 'assetId', 3, 'string', 'optional', null],
        ['category', 'category', 4, 'string', 'optional', null],
        ['aliases', 'aliases', 5, 'message', 'optional', ['message', AliasList::class]],
        ['license', 'license', 6, 'string', 'optional', null],
        ['sensitive', 'sensitive', 7, 'bool', 'optional', null],
        ];
    }
}
