<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.CreateOverlayRequest`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class CreateOverlayRequest extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.CreateOverlayRequest';

    public ?string $channel_id = null;
    /** @var string|int|null OverlayKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?string $preset = null;
    public ?string $custom_css = null;
    public ?OverlaySettings $settings = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['channel_id', 'channelId', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', OverlayKind::class]],
        ['name', 'name', 3, 'string', 'optional', null],
        ['preset', 'preset', 4, 'string', 'optional', null],
        ['custom_css', 'customCss', 5, 'string', 'optional', null],
        ['settings', 'settings', 6, 'message', 'optional', ['message', OverlaySettings::class]],
        ];
    }
}
