<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.App`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class App extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.App';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?Image $icon = null;
    public ?string $homepage_url = null;
    public ?string $privacy_policy_url = null;
    /** @var list<string> */
    public array $redirect_uris = [];
    /** @var list<string> */
    public array $scopes = [];
    /** @var string|int|null AppClientType name */
    public string|int|null $client_type = null;
    public ?string $client_secret_hint = null;
    /** @var string|int|null AppStatus name */
    public string|int|null $status = null;
    public ?string $disabled_reason = null;
    public ?int $user_count = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;
    public ?\DateTimeImmutable $previous_secret_expires_at = null;
    public ?bool $device_flow = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['icon', 'icon', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['homepage_url', 'homepageUrl', 5, 'string', 'optional', null],
        ['privacy_policy_url', 'privacyPolicyUrl', 6, 'string', 'optional', null],
        ['redirect_uris', 'redirectUris', 7, 'string', 'repeated', null],
        ['scopes', 'scopes', 8, 'string', 'repeated', null],
        ['client_type', 'clientType', 9, 'enum', 'optional', ['enum', AppClientType::class]],
        ['client_secret_hint', 'clientSecretHint', 10, 'string', 'optional', null],
        ['status', 'status', 11, 'enum', 'optional', ['enum', AppStatus::class]],
        ['disabled_reason', 'disabledReason', 12, 'string', 'optional', null],
        ['user_count', 'userCount', 13, 'int32', 'optional', null],
        ['created_at', 'createdAt', 14, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 15, 'message', 'optional', 'timestamp'],
        ['previous_secret_expires_at', 'previousSecretExpiresAt', 16, 'message', 'optional', 'timestamp'],
        ['device_flow', 'deviceFlow', 17, 'bool', 'optional', null],
        ];
    }
}
