<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Spaces\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.spaces.v1.UpdateSpaceRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateSpaceRequest extends Message
{
    public const FULL_NAME = 'tokuly.spaces.v1.UpdateSpaceRequest';

    public ?string $space_id = null;
    public ?string $title = null;
    /** @var list<string> */
    public array $tags = [];
    public ?bool $set_tags = null;
    public ?string $language = null;
    /** @var string|int|null SpaceAudience name */
    public string|int|null $audience = null;
    public ?\DateTimeImmutable $scheduled_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['space_id', 'spaceId', 1, 'string', 'optional', null],
        ['title', 'title', 2, 'string', 'optional', null],
        ['tags', 'tags', 3, 'string', 'repeated', null],
        ['set_tags', 'setTags', 4, 'bool', 'optional', null],
        ['language', 'language', 5, 'string', 'optional', null],
        ['audience', 'audience', 6, 'enum', 'optional', ['enum', SpaceAudience::class]],
        ['scheduled_at', 'scheduledAt', 7, 'message', 'optional', 'timestamp'],
        ];
    }
}
