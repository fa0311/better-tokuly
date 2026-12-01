<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.admin.v1.GetUserResponse`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class GetUserResponse extends Message
{
    public const FULL_NAME = 'tokuly.admin.v1.GetUserResponse';

    public ?AdminUser $user = null;
    public ?UserModerationSummary $moderation = null;
    /** @var list<ModerationAction> */
    public array $recent_actions = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['user', 'user', 1, 'message', 'optional', ['message', AdminUser::class]],
        ['moderation', 'moderation', 2, 'message', 'optional', ['message', UserModerationSummary::class]],
        ['recent_actions', 'recentActions', 3, 'message', 'repeated', ['message', ModerationAction::class]],
        ];
    }
}
