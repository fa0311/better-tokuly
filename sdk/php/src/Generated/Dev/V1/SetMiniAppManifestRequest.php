<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.SetMiniAppManifestRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class SetMiniAppManifestRequest extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.SetMiniAppManifestRequest';

    public ?string $app_id = null;
    public ?string $name = null;
    public ?string $icon_asset_id = null;
    public ?string $launch_url = null;
    /** @var list<string> */
    public array $scopes = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app_id', 'appId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['icon_asset_id', 'iconAssetId', 3, 'string', 'optional', null],
        ['launch_url', 'launchUrl', 4, 'string', 'optional', null],
        ['scopes', 'scopes', 5, 'string', 'repeated', null],
        ];
    }
}
