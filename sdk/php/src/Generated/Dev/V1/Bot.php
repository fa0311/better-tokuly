<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.Bot`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Bot extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.Bot';

    public ?UserSummary $user = null;
    public ?string $bio = null;
    public ?bool $disabled = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $token_count = null;
    public ?\DateTimeImmutable $last_used_at = null;
    public ?UserSummary $owner = null;
    public ?bool $suspended = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['bio', 'bio', 2, 'string', 'optional', null],
        ['disabled', 'disabled', 3, 'bool', 'optional', null],
        ['created_at', 'createdAt', 4, 'message', 'optional', 'timestamp'],
        ['token_count', 'tokenCount', 5, 'int32', 'optional', null],
        ['last_used_at', 'lastUsedAt', 6, 'message', 'optional', 'timestamp'],
        ['owner', 'owner', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['suspended', 'suspended', 8, 'bool', 'optional', null],
        ];
    }
}
