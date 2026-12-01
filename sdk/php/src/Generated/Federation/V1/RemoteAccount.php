<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.federation.v1.RemoteAccount`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class RemoteAccount extends Message
{
    public const FULL_NAME = 'tokuly.federation.v1.RemoteAccount';

    public ?string $actor_url = null;
    public ?string $address = null;
    public ?string $display_name = null;
    public ?string $summary = null;
    public ?string $profile_url = null;
    public ?bool $bot = null;
    /** @var string|int|null RemoteFollowState name */
    public string|int|null $follow_state = null;
    public ?bool $blocked = null;
    public ?bool $server_hidden = null;
    public ?string $id = null;
    public ?Image $avatar = null;
    public ?Image $header = null;
    /** @var list<RemoteProfileField> */
    public array $fields = [];
    /** @var list<RemoteEmoji> */
    public array $emojis = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['actor_url', 'actorUrl', 1, 'string', 'optional', null],
        ['address', 'address', 2, 'string', 'optional', null],
        ['display_name', 'displayName', 3, 'string', 'optional', null],
        ['summary', 'summary', 4, 'string', 'optional', null],
        ['profile_url', 'profileUrl', 5, 'string', 'optional', null],
        ['bot', 'bot', 6, 'bool', 'optional', null],
        ['follow_state', 'followState', 7, 'enum', 'optional', ['enum', RemoteFollowState::class]],
        ['blocked', 'blocked', 8, 'bool', 'optional', null],
        ['server_hidden', 'serverHidden', 9, 'bool', 'optional', null],
        ['id', 'id', 10, 'string', 'optional', null],
        ['avatar', 'avatar', 11, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['header', 'header', 12, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['fields', 'fields', 13, 'message', 'repeated', ['message', RemoteProfileField::class]],
        ['emojis', 'emojis', 14, 'message', 'repeated', ['message', RemoteEmoji::class]],
        ];
    }
}
