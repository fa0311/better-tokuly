<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.GetCurrentTokenResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetCurrentTokenResponse extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.GetCurrentTokenResponse';

    /** @var string|int|null CredentialKind name */
    public string|int|null $kind = null;
    public ?UserSummary $user = null;
    /** @var list<string> */
    public array $scopes = [];
    public ?\DateTimeImmutable $expires_at = null;
    public ?PublicApp $app = null;
    public ?int $rate_limit_per_minute = null;
    public ?string $credential_id = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['kind', 'kind', 1, 'enum', 'optional', ['enum', CredentialKind::class]],
        ['user', 'user', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['scopes', 'scopes', 3, 'string', 'repeated', null],
        ['expires_at', 'expiresAt', 4, 'message', 'optional', 'timestamp'],
        ['app', 'app', 5, 'message', 'optional', ['message', PublicApp::class]],
        ['rate_limit_per_minute', 'rateLimitPerMinute', 6, 'int32', 'optional', null],
        ['credential_id', 'credentialId', 7, 'string', 'optional', null],
        ];
    }
}
