<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Image;
use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.Me`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Me extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.Me';

    public ?UserSummary $user = null;
    public ?string $email = null;
    public ?bool $email_verified = null;
    public ?string $bio = null;
    public ?Image $banner = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?bool $totp_enabled = null;
    public ?int $passkey_count = null;
    public ?bool $has_password = null;
    /** @var list<string> */
    public array $roles = [];
    public ?\DateTimeImmutable $deletion_scheduled_at = null;
    public ?Status $status = null;
    public ?string $birthdate = null;
    /** @var array<string,bool> */
    public array $features = [];
    public ?string $locale = null;
    public ?string $time_zone = null;
    public ?ProfileExtras $extras = null;
    public ?bool $bot = null;
    public ?UserSummary $bot_owner = null;
    public ?string $school_name = null;
    public ?bool $minor = null;
    public ?bool $too_young = null;
    public ?\DateTimeImmutable $too_young_until = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['email', 'email', 2, 'string', 'optional', null],
        ['email_verified', 'emailVerified', 3, 'bool', 'optional', null],
        ['bio', 'bio', 4, 'string', 'optional', null],
        ['banner', 'banner', 5, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\Image::class]],
        ['created_at', 'createdAt', 6, 'message', 'optional', 'timestamp'],
        ['totp_enabled', 'totpEnabled', 7, 'bool', 'optional', null],
        ['passkey_count', 'passkeyCount', 8, 'int32', 'optional', null],
        ['has_password', 'hasPassword', 9, 'bool', 'optional', null],
        ['roles', 'roles', 10, 'string', 'repeated', null],
        ['deletion_scheduled_at', 'deletionScheduledAt', 11, 'message', 'optional', 'timestamp'],
        ['status', 'status', 12, 'message', 'optional', ['message', Status::class]],
        ['birthdate', 'birthdate', 13, 'string', 'optional', null],
        ['features', 'features', 14, 'message', 'repeated', ['map', 'string', 'bool', null]],
        ['locale', 'locale', 15, 'string', 'optional', null],
        ['time_zone', 'timeZone', 16, 'string', 'optional', null],
        ['extras', 'extras', 17, 'message', 'optional', ['message', ProfileExtras::class]],
        ['bot', 'bot', 18, 'bool', 'optional', null],
        ['bot_owner', 'botOwner', 19, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['school_name', 'schoolName', 20, 'string', 'optional', null],
        ['minor', 'minor', 21, 'bool', 'optional', null],
        ['too_young', 'tooYoung', 22, 'bool', 'optional', null],
        ['too_young_until', 'tooYoungUntil', 23, 'message', 'optional', 'timestamp'],
        ];
    }
}
