<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.MiniApp`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class MiniApp extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.MiniApp';

    public ?string $app_id = null;
    public ?string $name = null;
    public ?Image $icon = null;
    public ?string $launch_url = null;
    public ?string $origin = null;
    /** @var list<MiniAppScope> */
    public array $scopes = [];
    public ?UserSummary $developer = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['app_id', 'appId', 1, 'string', 'optional', null],
        ['name', 'name', 2, 'string', 'optional', null],
        ['icon', 'icon', 3, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['launch_url', 'launchUrl', 4, 'string', 'optional', null],
        ['origin', 'origin', 5, 'string', 'optional', null],
        ['scopes', 'scopes', 6, 'message', 'repeated', ['message', MiniAppScope::class]],
        ['developer', 'developer', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ];
    }
}
