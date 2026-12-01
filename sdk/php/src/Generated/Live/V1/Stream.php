<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Generated\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Message;

/**
 * Generated value object for `tokuly.live.v1.Stream`.
 *
 * Properties use proto (snake_case) names; {@see toArray()} emits
 * canonical protoJSON with lowerCamelCase keys.
 */
final class Stream extends Message
{
    public const FULL_NAME = 'tokuly.live.v1.Stream';

    public ?StreamSummary $summary = null;
    public ?string $description = null;
    /** @var list<string> */
    public array $tags = [];
    public ?bool $dvr_enabled = null;
    public ?bool $auto_archive = null;
    public ?bool $gifts_enabled = null;
    public ?ChatSettings $chat = null;
    public ?Playback $playback = null;
    public ?ChatMessage $pinned_message = null;
    /** @var list<ChatMessage> */
    public array $highlighted_gifts = [];
    public ?Poll $active_poll = null;
    /** @var string|int|null ArchiveStatus name */
    public string|int|null $archive_status = null;
    public ?string $archive_video_id = null;
    public ?string $raid_target_stream_id = null;
    public ?StreamViewerState $viewer = null;
    public ?StreamStudioInfo $studio = null;
    public ?string $realtime_topic = null;
    public ?int $report_interval_seconds = null;

    /** @return list<array{0:string,1:string,2:int,3:string,4:string,5:mixed}> */
    protected static function fieldDefs(): array
    {
        return [
        ['summary', 'summary', 1, 'message', 'optional', ['message', StreamSummary::class]],
        ['description', 'description', 2, 'string', 'optional', null],
        ['tags', 'tags', 3, 'string', 'repeated', null],
        ['dvr_enabled', 'dvrEnabled', 4, 'bool', 'optional', null],
        ['auto_archive', 'autoArchive', 5, 'bool', 'optional', null],
        ['gifts_enabled', 'giftsEnabled', 6, 'bool', 'optional', null],
        ['chat', 'chat', 7, 'message', 'optional', ['message', ChatSettings::class]],
        ['playback', 'playback', 8, 'message', 'optional', ['message', Playback::class]],
        ['pinned_message', 'pinnedMessage', 9, 'message', 'optional', ['message', ChatMessage::class]],
        ['highlighted_gifts', 'highlightedGifts', 10, 'message', 'repeated', ['message', ChatMessage::class]],
        ['active_poll', 'activePoll', 11, 'message', 'optional', ['message', Poll::class]],
        ['archive_status', 'archiveStatus', 12, 'enum', 'optional', ['enum', ArchiveStatus::class]],
        ['archive_video_id', 'archiveVideoId', 13, 'string', 'optional', null],
        ['raid_target_stream_id', 'raidTargetStreamId', 14, 'string', 'optional', null],
        ['viewer', 'viewer', 15, 'message', 'optional', ['message', StreamViewerState::class]],
        ['studio', 'studio', 16, 'message', 'optional', ['message', StreamStudioInfo::class]],
        ['realtime_topic', 'realtimeTopic', 17, 'string', 'optional', null],
        ['report_interval_seconds', 'reportIntervalSeconds', 18, 'int32', 'optional', null],
        ];
    }
}
