<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Overlay`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Overlay extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Overlay';

    public ?string $id = null;
    public ?string $channel_id = null;
    /** @var string|int|null OverlayKind name */
    public string|int|null $kind = null;
    public ?string $name = null;
    public ?string $preset = null;
    public ?string $custom_css = null;
    public ?OverlaySettings $settings = null;
    public ?string $token = null;
    public ?string $url = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $updated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['channel_id', 'channelId', 2, 'string', 'optional', null],
        ['kind', 'kind', 3, 'enum', 'optional', ['enum', OverlayKind::class]],
        ['name', 'name', 4, 'string', 'optional', null],
        ['preset', 'preset', 5, 'string', 'optional', null],
        ['custom_css', 'customCss', 6, 'string', 'optional', null],
        ['settings', 'settings', 7, 'message', 'optional', ['message', OverlaySettings::class]],
        ['token', 'token', 8, 'string', 'optional', null],
        ['url', 'url', 9, 'string', 'optional', null],
        ['created_at', 'createdAt', 10, 'message', 'optional', 'timestamp'],
        ['updated_at', 'updatedAt', 11, 'message', 'optional', 'timestamp'],
        ];
    }
}
