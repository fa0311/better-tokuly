<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Common\V1\Visibility;

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.identity.v1.PrivacySettings`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class PrivacySettings extends Message
{
    public const FULL_NAME = 'tokuly.identity.v1.PrivacySettings';

    /** @var string|int|null Audience name */
    public string|int|null $friend_requests_from = null;
    /** @var string|int|null Audience name */
    public string|int|null $friend_list_visible_to = null;
    /** @var string|int|null Audience name */
    public string|int|null $footprints_visible_to = null;
    public ?bool $nearby_discoverable = null;
    public ?bool $share_battery = null;
    public ?bool $share_activity = null;
    public ?bool $share_online_status = null;
    public ?bool $share_place_labels = null;
    public ?bool $share_now_playing = null;
    public ?int $location_history_days = null;
    public ?bool $record_history = null;
    public ?bool $share_views = null;
    /** @var string|int|null Audience name */
    public string|int|null $direct_messages_from = null;
    /** @var string|int|null Audience name */
    public string|int|null $calls_from = null;
    /** @var string|int|null Visibility name */
    public string|int|null $default_note_visibility = null;
    /** @var string|int|null Audience name */
    public string|int|null $birthday_visible_to = null;
    public ?bool $birthday_show_year = null;
    /** @var string|int|null Audience name */
    public string|int|null $discoverable_to = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['friend_requests_from', 'friendRequestsFrom', 1, 'enum', 'optional', ['enum', Audience::class]],
        ['friend_list_visible_to', 'friendListVisibleTo', 2, 'enum', 'optional', ['enum', Audience::class]],
        ['footprints_visible_to', 'footprintsVisibleTo', 3, 'enum', 'optional', ['enum', Audience::class]],
        ['nearby_discoverable', 'nearbyDiscoverable', 5, 'bool', 'optional', null],
        ['share_battery', 'shareBattery', 6, 'bool', 'optional', null],
        ['share_activity', 'shareActivity', 7, 'bool', 'optional', null],
        ['share_online_status', 'shareOnlineStatus', 8, 'bool', 'optional', null],
        ['share_place_labels', 'sharePlaceLabels', 9, 'bool', 'optional', null],
        ['share_now_playing', 'shareNowPlaying', 10, 'bool', 'optional', null],
        ['location_history_days', 'locationHistoryDays', 11, 'int32', 'optional', null],
        ['record_history', 'recordHistory', 12, 'bool', 'optional', null],
        ['share_views', 'shareViews', 13, 'bool', 'optional', null],
        ['direct_messages_from', 'directMessagesFrom', 14, 'enum', 'optional', ['enum', Audience::class]],
        ['calls_from', 'callsFrom', 15, 'enum', 'optional', ['enum', Audience::class]],
        ['default_note_visibility', 'defaultNoteVisibility', 16, 'enum', 'optional', ['enum', \Tokuly\Sdk\Generated\Common\V1\Visibility::class]],
        ['birthday_visible_to', 'birthdayVisibleTo', 17, 'enum', 'optional', ['enum', Audience::class]],
        ['birthday_show_year', 'birthdayShowYear', 18, 'bool', 'optional', null],
        ['discoverable_to', 'discoverableTo', 19, 'enum', 'optional', ['enum', Audience::class]],
        ];
    }
}
