<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.AntennaInput`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AntennaInput extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.AntennaInput';

    public ?string $name = null;
    /** @var list<KeywordGroup> */
    public array $keywords = [];
    /** @var list<string> */
    public array $exclude_words = [];
    /** @var string|int|null AntennaSource name */
    public string|int|null $source = null;
    public ?string $list_id = null;
    /** @var list<string> */
    public array $user_ids = [];
    public ?bool $with_replies = null;
    public ?bool $media_only = null;
    public ?bool $notify = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['keywords', 'keywords', 2, 'message', 'repeated', ['message', KeywordGroup::class]],
        ['exclude_words', 'excludeWords', 3, 'string', 'repeated', null],
        ['source', 'source', 4, 'enum', 'optional', ['enum', AntennaSource::class]],
        ['list_id', 'listId', 5, 'string', 'optional', null],
        ['user_ids', 'userIds', 6, 'string', 'repeated', null],
        ['with_replies', 'withReplies', 7, 'bool', 'optional', null],
        ['media_only', 'mediaOnly', 8, 'bool', 'optional', null],
        ['notify', 'notify', 9, 'bool', 'optional', null],
        ];
    }
}
