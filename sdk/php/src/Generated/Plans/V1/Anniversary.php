<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.plans.v1.Anniversary`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Anniversary extends Message
{
    public const FULL_NAME = 'tokuly.plans.v1.Anniversary';

    public ?string $id = null;
    /** @var string|int|null AnniversaryKind name */
    public string|int|null $kind = null;
    /** @var string|int|null AnniversaryStatus name */
    public string|int|null $status = null;
    public ?UserSummary $partner = null;
    public ?string $start_date = null;
    public ?bool $count_start_day = null;
    public ?int $days = null;
    public ?string $title = null;
    public ?string $emoji = null;
    public ?bool $invited_by_me = null;
    public ?bool $show_on_profile = null;
    public ?bool $partner_shows_on_profile = null;
    /** @var list<Milestone> */
    public array $upcoming = [];
    public ?\DateTimeImmutable $created_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['id', 'id', 1, 'string', 'optional', null],
        ['kind', 'kind', 2, 'enum', 'optional', ['enum', AnniversaryKind::class]],
        ['status', 'status', 3, 'enum', 'optional', ['enum', AnniversaryStatus::class]],
        ['partner', 'partner', 4, 'message', 'optional', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['start_date', 'startDate', 5, 'string', 'optional', null],
        ['count_start_day', 'countStartDay', 6, 'bool', 'optional', null],
        ['days', 'days', 7, 'int32', 'optional', null],
        ['title', 'title', 8, 'string', 'optional', null],
        ['emoji', 'emoji', 9, 'string', 'optional', null],
        ['invited_by_me', 'invitedByMe', 10, 'bool', 'optional', null],
        ['show_on_profile', 'showOnProfile', 11, 'bool', 'optional', null],
        ['partner_shows_on_profile', 'partnerShowsOnProfile', 12, 'bool', 'optional', null],
        ['upcoming', 'upcoming', 13, 'message', 'repeated', ['message', Milestone::class]],
        ['created_at', 'createdAt', 14, 'message', 'optional', 'timestamp'],
        ];
    }
}
