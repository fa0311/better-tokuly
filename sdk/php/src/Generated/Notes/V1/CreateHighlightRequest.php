<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.CreateHighlightRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateHighlightRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.CreateHighlightRequest';

    public ?string $title = null;
    /** @var list<string> */
    public array $story_ids = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['story_ids', 'storyIds', 2, 'string', 'repeated', null],
        ];
    }
}
