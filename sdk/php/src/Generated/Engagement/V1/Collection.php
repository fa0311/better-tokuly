<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.engagement.v1.Collection`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Collection extends Message
{
    public const FULL_NAME = 'tokuly.engagement.v1.Collection';

    public ?string $id = null;
    public ?string $name = null;
    public ?bool $is_default = null;
    public ?int $item_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?bool $contains_subject = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['is_default', 'isDefault', 3, 'bool', 'optional', null],
        ['item_count', 'itemCount', 4, 'int32', 'optional', null],
        ['created_at', 'createdAt', 5, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 6, 'message', 'optional', 'timestamp'],
        ['contains_subject', 'containsSubject', 7, 'bool', 'optional', null],
        ];
    }
}
