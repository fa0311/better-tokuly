<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.CreateAppRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateAppRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.CreateAppRequest';

    public ?string $name = null;
    public ?string $description = null;
    public ?string $homepage_url = null;
    public ?string $privacy_policy_url = null;
    /** @var list<string> */
    public array $redirect_uris = [];
    /** @var list<string> */
    public array $scopes = [];
    /** @var string|int|null AppClientType name */
    public string|int|null $client_type = null;
    public ?string $icon_asset_id = null;
    public ?bool $device_flow = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['name', 'name', 1, 'string', 'optional', null],
        ['description', 'description', 2, 'string', 'optional', null],
        ['homepage_url', 'homepageUrl', 3, 'string', 'optional', null],
        ['privacy_policy_url', 'privacyPolicyUrl', 4, 'string', 'optional', null],
        ['redirect_uris', 'redirectUris', 5, 'string', 'repeated', null],
        ['scopes', 'scopes', 6, 'string', 'repeated', null],
        ['client_type', 'clientType', 7, 'enum', 'optional', ['enum', AppClientType::class]],
        ['icon_asset_id', 'iconAssetId', 8, 'string', 'optional', null],
        ['device_flow', 'deviceFlow', 9, 'bool', 'optional', null],
        ];
    }
}
