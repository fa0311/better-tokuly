<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Live\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Live\V1\CreateStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\CreateStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\DeleteStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\DeleteStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\EndStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\EndStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\GetIngestInfoRequest;
use Tokuly\Sdk\Generated\Live\V1\GetIngestInfoResponse;
use Tokuly\Sdk\Generated\Live\V1\GetRaidSettingsRequest;
use Tokuly\Sdk\Generated\Live\V1\GetRaidSettingsResponse;
use Tokuly\Sdk\Generated\Live\V1\GetStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\GetStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\ListChannelStreamsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListChannelStreamsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListFriendStreamsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListFriendStreamsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListLiveStreamsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListLiveStreamsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListSubscribedStreamsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListSubscribedStreamsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListUpcomingStreamsRequest;
use Tokuly\Sdk\Generated\Live\V1\ListUpcomingStreamsResponse;
use Tokuly\Sdk\Generated\Live\V1\ListViewersRequest;
use Tokuly\Sdk\Generated\Live\V1\ListViewersResponse;
use Tokuly\Sdk\Generated\Live\V1\RaidStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\RaidStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\ReportWatchingRequest;
use Tokuly\Sdk\Generated\Live\V1\ReportWatchingResponse;
use Tokuly\Sdk\Generated\Live\V1\RotateStreamKeyRequest;
use Tokuly\Sdk\Generated\Live\V1\RotateStreamKeyResponse;
use Tokuly\Sdk\Generated\Live\V1\SetRaidSettingsRequest;
use Tokuly\Sdk\Generated\Live\V1\SetRaidSettingsResponse;
use Tokuly\Sdk\Generated\Live\V1\SetReminderRequest;
use Tokuly\Sdk\Generated\Live\V1\SetReminderResponse;
use Tokuly\Sdk\Generated\Live\V1\StartStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\StartStreamResponse;
use Tokuly\Sdk\Generated\Live\V1\UpdateStreamRequest;
use Tokuly\Sdk\Generated\Live\V1\UpdateStreamResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.live.v1.LiveStreamService`.
 */
final class LiveStreamServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.live.v1.LiveStreamService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/CreateStream', 'request' => CreateStreamRequest::class, 'response' => CreateStreamResponse::class],
        'UpdateStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/UpdateStream', 'request' => UpdateStreamRequest::class, 'response' => UpdateStreamResponse::class],
        'DeleteStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/DeleteStream', 'request' => DeleteStreamRequest::class, 'response' => DeleteStreamResponse::class],
        'GetStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/GetStream', 'request' => GetStreamRequest::class, 'response' => GetStreamResponse::class],
        'ListChannelStreams' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListChannelStreams', 'request' => ListChannelStreamsRequest::class, 'response' => ListChannelStreamsResponse::class],
        'ListLiveStreams' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListLiveStreams', 'request' => ListLiveStreamsRequest::class, 'response' => ListLiveStreamsResponse::class],
        'ListUpcomingStreams' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListUpcomingStreams', 'request' => ListUpcomingStreamsRequest::class, 'response' => ListUpcomingStreamsResponse::class],
        'ListSubscribedStreams' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListSubscribedStreams', 'request' => ListSubscribedStreamsRequest::class, 'response' => ListSubscribedStreamsResponse::class],
        'ListFriendStreams' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListFriendStreams', 'request' => ListFriendStreamsRequest::class, 'response' => ListFriendStreamsResponse::class],
        'GetIngestInfo' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/GetIngestInfo', 'request' => GetIngestInfoRequest::class, 'response' => GetIngestInfoResponse::class],
        'RotateStreamKey' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/RotateStreamKey', 'request' => RotateStreamKeyRequest::class, 'response' => RotateStreamKeyResponse::class],
        'StartStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/StartStream', 'request' => StartStreamRequest::class, 'response' => StartStreamResponse::class],
        'EndStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/EndStream', 'request' => EndStreamRequest::class, 'response' => EndStreamResponse::class],
        'SetReminder' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/SetReminder', 'request' => SetReminderRequest::class, 'response' => SetReminderResponse::class],
        'ReportWatching' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ReportWatching', 'request' => ReportWatchingRequest::class, 'response' => ReportWatchingResponse::class],
        'ListViewers' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/ListViewers', 'request' => ListViewersRequest::class, 'response' => ListViewersResponse::class],
        'RaidStream' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/RaidStream', 'request' => RaidStreamRequest::class, 'response' => RaidStreamResponse::class],
        'GetRaidSettings' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/GetRaidSettings', 'request' => GetRaidSettingsRequest::class, 'response' => GetRaidSettingsResponse::class],
        'SetRaidSettings' => ['kind' => 'unary', 'path' => '/tokuly.live.v1.LiveStreamService/SetRaidSettings', 'request' => SetRaidSettingsRequest::class, 'response' => SetRaidSettingsResponse::class],
    ];

    /**
     * @param CreateStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createStream(CreateStreamRequest|array $request, array $headers = []): CreateStreamResponse
    {
        return $this->callUnary('CreateStream', $request, CreateStreamRequest::class, CreateStreamResponse::class, $headers);
    }

    /**
     * @param UpdateStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateStream(UpdateStreamRequest|array $request, array $headers = []): UpdateStreamResponse
    {
        return $this->callUnary('UpdateStream', $request, UpdateStreamRequest::class, UpdateStreamResponse::class, $headers);
    }

    /**
     * @param DeleteStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteStream(DeleteStreamRequest|array $request, array $headers = []): DeleteStreamResponse
    {
        return $this->callUnary('DeleteStream', $request, DeleteStreamRequest::class, DeleteStreamResponse::class, $headers);
    }

    /**
     * @param GetStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStream(GetStreamRequest|array $request, array $headers = []): GetStreamResponse
    {
        return $this->callUnary('GetStream', $request, GetStreamRequest::class, GetStreamResponse::class, $headers);
    }

    /**
     * @param ListChannelStreamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannelStreams(ListChannelStreamsRequest|array $request, array $headers = []): ListChannelStreamsResponse
    {
        return $this->callUnary('ListChannelStreams', $request, ListChannelStreamsRequest::class, ListChannelStreamsResponse::class, $headers);
    }

    /**
     * @param ListLiveStreamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLiveStreams(ListLiveStreamsRequest|array $request, array $headers = []): ListLiveStreamsResponse
    {
        return $this->callUnary('ListLiveStreams', $request, ListLiveStreamsRequest::class, ListLiveStreamsResponse::class, $headers);
    }

    /**
     * @param ListUpcomingStreamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUpcomingStreams(ListUpcomingStreamsRequest|array $request, array $headers = []): ListUpcomingStreamsResponse
    {
        return $this->callUnary('ListUpcomingStreams', $request, ListUpcomingStreamsRequest::class, ListUpcomingStreamsResponse::class, $headers);
    }

    /**
     * @param ListSubscribedStreamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSubscribedStreams(ListSubscribedStreamsRequest|array $request, array $headers = []): ListSubscribedStreamsResponse
    {
        return $this->callUnary('ListSubscribedStreams', $request, ListSubscribedStreamsRequest::class, ListSubscribedStreamsResponse::class, $headers);
    }

    /**
     * @param ListFriendStreamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendStreams(ListFriendStreamsRequest|array $request, array $headers = []): ListFriendStreamsResponse
    {
        return $this->callUnary('ListFriendStreams', $request, ListFriendStreamsRequest::class, ListFriendStreamsResponse::class, $headers);
    }

    /**
     * @param GetIngestInfoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getIngestInfo(GetIngestInfoRequest|array $request, array $headers = []): GetIngestInfoResponse
    {
        return $this->callUnary('GetIngestInfo', $request, GetIngestInfoRequest::class, GetIngestInfoResponse::class, $headers);
    }

    /**
     * @param RotateStreamKeyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rotateStreamKey(RotateStreamKeyRequest|array $request, array $headers = []): RotateStreamKeyResponse
    {
        return $this->callUnary('RotateStreamKey', $request, RotateStreamKeyRequest::class, RotateStreamKeyResponse::class, $headers);
    }

    /**
     * @param StartStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startStream(StartStreamRequest|array $request, array $headers = []): StartStreamResponse
    {
        return $this->callUnary('StartStream', $request, StartStreamRequest::class, StartStreamResponse::class, $headers);
    }

    /**
     * @param EndStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endStream(EndStreamRequest|array $request, array $headers = []): EndStreamResponse
    {
        return $this->callUnary('EndStream', $request, EndStreamRequest::class, EndStreamResponse::class, $headers);
    }

    /**
     * @param SetReminderRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setReminder(SetReminderRequest|array $request, array $headers = []): SetReminderResponse
    {
        return $this->callUnary('SetReminder', $request, SetReminderRequest::class, SetReminderResponse::class, $headers);
    }

    /**
     * @param ReportWatchingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reportWatching(ReportWatchingRequest|array $request, array $headers = []): ReportWatchingResponse
    {
        return $this->callUnary('ReportWatching', $request, ReportWatchingRequest::class, ReportWatchingResponse::class, $headers);
    }

    /**
     * @param ListViewersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listViewers(ListViewersRequest|array $request, array $headers = []): ListViewersResponse
    {
        return $this->callUnary('ListViewers', $request, ListViewersRequest::class, ListViewersResponse::class, $headers);
    }

    /**
     * @param RaidStreamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function raidStream(RaidStreamRequest|array $request, array $headers = []): RaidStreamResponse
    {
        return $this->callUnary('RaidStream', $request, RaidStreamRequest::class, RaidStreamResponse::class, $headers);
    }

    /**
     * @param GetRaidSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getRaidSettings(GetRaidSettingsRequest|array $request, array $headers = []): GetRaidSettingsResponse
    {
        return $this->callUnary('GetRaidSettings', $request, GetRaidSettingsRequest::class, GetRaidSettingsResponse::class, $headers);
    }

    /**
     * @param SetRaidSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setRaidSettings(SetRaidSettingsRequest|array $request, array $headers = []): SetRaidSettingsResponse
    {
        return $this->callUnary('SetRaidSettings', $request, SetRaidSettingsRequest::class, SetRaidSettingsResponse::class, $headers);
    }
}
