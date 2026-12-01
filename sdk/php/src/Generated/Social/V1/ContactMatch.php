<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\Relationship;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.social.v1.ContactMatch`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class ContactMatch extends Message
{
    public const FULL_NAME = 'tokuly.social.v1.ContactMatch';

    public ?string $contact_hash = null;
    public ?UserSummary $user = null;
    /** @var string|int|null Relationship name */
    public string|int|null $relationship = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['contact_hash', 'contactHash', 1, 'string', 'optional', null],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['relationship', 'relationship', 3, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Identity\V1\Relationship::class]],
        ];
    }
}
