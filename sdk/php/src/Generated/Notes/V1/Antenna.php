<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.notes.v1.Antenna`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Antenna extends Message
{
    public const FULL_NAME = 'tokuly.notes.v1.Antenna';

    public ?string $id = null;
    public ?string $name = null;
    /** @var list<KeywordGroup> */
    public array $keywords = [];
    /** @var list<string> */
    public array $exclude_words = [];
    /** @var string|int|null AntennaSource name */
    public string|int|null $source = null;
    public ?string $list_id = null;
    /** @var list<UserSummary> */
    public array $users = [];
    public ?bool $with_replies = null;
    public ?bool $media_only = null;
    public ?bool $notify = null;
    public ?\DateTimeImmutable $last_matched_at = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['keywords', 'keywords', 3, 'message', 'repeated', ['message', KeywordGroup::class]],
        ['exclude_words', 'excludeWords', 4, 'string', 'repeated', null],
        ['source', 'source', 5, 'enum', 'optional', ['enum', AntennaSource::class]],
        ['list_id', 'listId', 6, 'string', 'optional', null],
        ['users', 'users', 7, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['with_replies', 'withReplies', 8, 'bool', 'optional', null],
        ['media_only', 'mediaOnly', 9, 'bool', 'optional', null],
        ['notify', 'notify', 10, 'bool', 'optional', null],
        ['last_matched_at', 'lastMatchedAt', 11, 'message', 'optional', 'timestamp'],
        ['created_at', 'createdAt', 12, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 13, 'message', 'optional', 'timestamp'],
        ];
    }
}
