<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.dev.v1.PublicApp`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PublicApp extends Message
{
    public const FULL_NAME = 'tokuly.dev.v1.PublicApp';

    public ?string $id = null;
    public ?string $name = null;
    public ?string $description = null;
    public ?Image $icon = null;
    public ?string $homepage_url = null;
    public ?string $privacy_policy_url = null;
    public ?UserSummary $owner = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?int $user_count = null;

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
        ['owner', 'owner', 7, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['created_at', 'createdAt', 8, 'message', 'optional', 'timestamp'],
        ['user_count', 'userCount', 9, 'int32', 'optional', null],
        ];
    }
}
