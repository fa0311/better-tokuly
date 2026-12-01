<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.UpdateAppRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class UpdateAppRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.UpdateAppRequest';

    public ?string $app_id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?string $homepage_url = null;
    public ?string $privacy_policy_url = null;
    /** @var list<string> */
    public array $redirect_uris = [];
    /** @var list<string> */
    public array $scopes = [];
    public ?string $icon_asset_id = null;
    public ?bool $device_flow = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app_id', 'appId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['description', 'description', 3, 'string', 'optional', null],
        ['homepage_url', 'homepageUrl', 4, 'string', 'optional', null],
        ['privacy_policy_url', 'privacyPolicyUrl', 5, 'string', 'optional', null],
        ['redirect_uris', 'redirectUris', 6, 'string', 'repeated', null],
        ['scopes', 'scopes', 7, 'string', 'repeated', null],
        ['icon_asset_id', 'iconAssetId', 8, 'string', 'optional', null],
        ['device_flow', 'deviceFlow', 9, 'bool', 'optional', null],
        ];
    }
}
