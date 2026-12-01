<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\UserSummary;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.feed.v1.Recap`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Recap extends Message
{
    public const FULL_NAME = 'tokuly.feed.v1.Recap';

    /** @var string|int|null RecapPeriod name */
    public string|int|null $period = null;
    public ?string $title = null;
    public ?string $start_date = null;
    public ?string $end_date = null;
    public ?string $time_zone = null;
    public ?bool $complete = null;
    public ?int $activity_count = null;
    public ?int $active_day_count = null;
    /** @var list<RecapKindCount> */
    public array $kinds = [];
    public ?int $bump_count = null;
    public ?RecapFriend $most_bumped_friend = null;
    /** @var list<RecapFriend> */
    public array $top_bump_friends = [];
    public ?int $new_friend_count = null;
    /** @var list<UserSummary> */
    public array $new_friends = [];
    public ?int $place_count = null;
    /** @var list<string> */
    public array $place_names = [];
    public ?int $region_count = null;
    /** @var list<string> */
    public array $region_names = [];
    public ?int $area_count = null;
    public ?RecapDay $busiest_day = null;
    /** @var list<RecapDay> */
    public array $days = [];
    /** @var list<RecapHighlight> */
    public array $highlights = [];
    public ?\DateTimeImmutable $generated_at = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['period', 'period', 1, 'enum', 'optional', ['enum', RecapPeriod::class]],
        ['title', 'title', 2, 'string', 'optional', null],
        ['start_date', 'startDate', 3, 'string', 'optional', null],
        ['end_date', 'endDate', 4, 'string', 'optional', null],
        ['time_zone', 'timeZone', 5, 'string', 'optional', null],
        ['complete', 'complete', 6, 'bool', 'optional', null],
        ['activity_count', 'activityCount', 7, 'int32', 'optional', null],
        ['active_day_count', 'activeDayCount', 8, 'int32', 'optional', null],
        ['kinds', 'kinds', 9, 'message', 'repeated', ['message', RecapKindCount::class]],
        ['bump_count', 'bumpCount', 10, 'int32', 'optional', null],
        ['most_bumped_friend', 'mostBumpedFriend', 11, 'message', 'optional', ['message', RecapFriend::class]],
        ['top_bump_friends', 'topBumpFriends', 12, 'message', 'repeated', ['message', RecapFriend::class]],
        ['new_friend_count', 'newFriendCount', 13, 'int32', 'optional', null],
        ['new_friends', 'newFriends', 14, 'message', 'repeated', ['message', \Tokuly\Sdk\Generated\Common\V1\UserSummary::class]],
        ['place_count', 'placeCount', 15, 'int32', 'optional', null],
        ['place_names', 'placeNames', 16, 'string', 'repeated', null],
        ['region_count', 'regionCount', 17, 'int32', 'optional', null],
        ['region_names', 'regionNames', 18, 'string', 'repeated', null],
        ['area_count', 'areaCount', 19, 'int32', 'optional', null],
        ['busiest_day', 'busiestDay', 20, 'message', 'optional', ['message', RecapDay::class]],
        ['days', 'days', 21, 'message', 'repeated', ['message', RecapDay::class]],
        ['highlights', 'highlights', 22, 'message', 'repeated', ['message', RecapHighlight::class]],
        ['generated_at', 'generatedAt', 23, 'message', 'optional', 'timestamp'],
        ];
    }
}
