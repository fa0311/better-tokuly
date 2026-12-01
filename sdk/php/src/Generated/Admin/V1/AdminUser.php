<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.AdminUser`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class AdminUser extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.AdminUser';

    public ?UserSummary $user = null;
    public ?string $email = null;
    public ?bool $email_verified = null;
    /** @var list<string> */
    public array $roles = [];
    /** @var string|int|null AccountState name */
    public string|int|null $state = null;
    public ?Suspension $suspension = null;
    public ?\DateTimeImmutable $created_at = null;
    public ?\DateTimeImmutable $deletion_scheduled_at = null;
    public ?\DateTimeImmutable $deleted_at = null;
    public ?\DateTimeImmutable $last_active_at = null;
    public ?int $active_session_count = null;
    public ?string $locale = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['email', 'email', 2, 'string', 'optional', null],
        ['email_verified', 'emailVerified', 3, 'bool', 'optional', null],
        ['roles', 'roles', 4, 'string', 'repeated', null],
        ['state', 'state', 5, 'enum', 'optional', ['enum', AccountState::class]],
        ['suspension', 'suspension', 6, 'message', 'optional', ['message', Suspension::class]],
        ['created_at', 'createdAt', 7, 'message', 'optional', 'timestamp'],
        ['deletion_scheduled_at', 'deletionScheduledAt', 8, 'message', 'optional', 'timestamp'],
        ['deleted_at', 'deletedAt', 9, 'message', 'optional', 'timestamp'],
        ['last_active_at', 'lastActiveAt', 10, 'message', 'optional', 'timestamp'],
        ['active_session_count', 'activeSessionCount', 11, 'int32', 'optional', null],
        ['locale', 'locale', 12, 'string', 'optional', null],
        ];
    }
}
