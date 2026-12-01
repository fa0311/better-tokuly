<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Countdown`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Countdown extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Countdown';

    public ?string $id = null;
    public ?UserSummary $owner = null;
    public ?string $title = null;
    public ?string $emoji = null;
    public ?string $date = null;
    public ?bool $repeats_yearly = null;
    public ?string $next_date = null;
    public ?int $days_left = null;
    public ?\DateTimeImmutable $created_at = null;
    /** @var string|int|null CountdownSharing name */
    public string|int|null $sharing = null;
    /** @var list<UserSummary> */
    public array $shared_with = [];

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['owner', 'owner', 2, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['title', 'title', 3, 'string', 'optional', null],
        ['emoji', 'emoji', 4, 'string', 'optional', null],
        ['date', 'date', 5, 'string', 'optional', null],
        ['repeats_yearly', 'repeatsYearly', 6, 'bool', 'optional', null],
        ['next_date', 'nextDate', 7, 'string', 'optional', null],
        ['days_left', 'daysLeft', 8, 'int32', 'optional', null],
        ['created_at', 'createdAt', 9, 'message', 'optional', 'timestamp'],
        ['sharing', 'sharing', 10, 'enum', 'optional', ['enum', CountdownSharing::class]],
        ['shared_with', 'sharedWith', 11, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ];
    }
}
