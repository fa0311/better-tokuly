<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.CreateStoryRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateStoryRequest extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.CreateStoryRequest';

    public ?string $title = null;
    /** @var list<StoryItemInput> */
    public array $items = [];
    /** @var string|int|null StoryAudience name */
    public string|int|null $audience = null;
    /** @var list<string> */
    public array $audience_user_ids = [];
    public ?string $idempotency_key = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['title', 'title', 1, 'string', 'optional', null],
        ['items', 'items', 2, 'message', 'repeated', ['message', StoryItemInput::class]],
        ['audience', 'audience', 3, 'enum', 'optional', ['enum', StoryAudience::class]],
        ['audience_user_ids', 'audienceUserIds', 4, 'string', 'repeated', null],
        ['idempotency_key', 'idempotencyKey', 5, 'string', 'optional', null],
        ];
    }
}
