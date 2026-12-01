<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.emoji.v1.EmojiEvent`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class EmojiEvent extends Message
{
    public const FULL_NAME = 'tokuly.emoji.v1.EmojiEvent';

    public ?CatalogChanged $catalog_changed = null;
    public ?EmojiDetail $submission_updated = null;
    public ?Import $import_updated = null;
    public ?Export $export_updated = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['catalog_changed', 'catalogChanged', 1, 'message', 'optional', ['message', CatalogChanged::class]],
        ['submission_updated', 'submissionUpdated', 2, 'message', 'optional', ['message', EmojiDetail::class]],
        ['import_updated', 'importUpdated', 3, 'message', 'optional', ['message', Import::class]],
        ['export_updated', 'exportUpdated', 4, 'message', 'optional', ['message', Export::class]],
        ];
    }
}
