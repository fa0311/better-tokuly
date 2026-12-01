<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.AppUser`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AppUser extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.AppUser';

    public ?UserSummary $user = null;
    /** @var list<string> */
    public array $scopes = [];
    public ?\DateTimeImmutable $authorized_at = null;
    public ?\DateTimeImmutable $last_used_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['scopes', 'scopes', 2, 'string', 'repeated', null],
        ['authorized_at', 'authorizedAt', 3, 'message', 'optional', 'timestamp'],
        ['last_used_at', 'lastUsedAt', 4, 'message', 'optional', 'timestamp'],
        ];
    }
}
