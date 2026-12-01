<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\ClearWatchHistoryRequest;
use Tokuly\Sdk\Generated\Video\V1\ClearWatchHistoryResponse;
use Tokuly\Sdk\Generated\Video\V1\GetWatchHistorySettingsRequest;
use Tokuly\Sdk\Generated\Video\V1\GetWatchHistorySettingsResponse;
use Tokuly\Sdk\Generated\Video\V1\ListWatchHistoryRequest;
use Tokuly\Sdk\Generated\Video\V1\ListWatchHistoryResponse;
use Tokuly\Sdk\Generated\Video\V1\RemoveWatchHistoryItemRequest;
use Tokuly\Sdk\Generated\Video\V1\RemoveWatchHistoryItemResponse;
use Tokuly\Sdk\Generated\Video\V1\ReportPlaybackRequest;
use Tokuly\Sdk\Generated\Video\V1\ReportPlaybackResponse;
use Tokuly\Sdk\Generated\Video\V1\SetWatchHistoryPausedRequest;
use Tokuly\Sdk\Generated\Video\V1\SetWatchHistoryPausedResponse;
use Tokuly\Sdk\Generated\Video\V1\StartPlaybackRequest;
use Tokuly\Sdk\Generated\Video\V1\StartPlaybackResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.PlaybackService`.
 */
final class PlaybackServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.PlaybackService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'StartPlayback' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/StartPlayback', 'request' => StartPlaybackRequest::class, 'response' => StartPlaybackResponse::class],
        'ReportPlayback' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/ReportPlayback', 'request' => ReportPlaybackRequest::class, 'response' => ReportPlaybackResponse::class],
        'ListWatchHistory' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/ListWatchHistory', 'request' => ListWatchHistoryRequest::class, 'response' => ListWatchHistoryResponse::class],
        'RemoveWatchHistoryItem' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/RemoveWatchHistoryItem', 'request' => RemoveWatchHistoryItemRequest::class, 'response' => RemoveWatchHistoryItemResponse::class],
        'ClearWatchHistory' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/ClearWatchHistory', 'request' => ClearWatchHistoryRequest::class, 'response' => ClearWatchHistoryResponse::class],
        'GetWatchHistorySettings' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/GetWatchHistorySettings', 'request' => GetWatchHistorySettingsRequest::class, 'response' => GetWatchHistorySettingsResponse::class],
        'SetWatchHistoryPaused' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.PlaybackService/SetWatchHistoryPaused', 'request' => SetWatchHistoryPausedRequest::class, 'response' => SetWatchHistoryPausedResponse::class],
    ];

    /**
     * @param StartPlaybackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startPlayback(StartPlaybackRequest|array $request, array $headers = []): StartPlaybackResponse
    {
        return $this->callUnary('StartPlayback', $request, StartPlaybackRequest::class, StartPlaybackResponse::class, $headers);
    }

    /**
     * @param ReportPlaybackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reportPlayback(ReportPlaybackRequest|array $request, array $headers = []): ReportPlaybackResponse
    {
        return $this->callUnary('ReportPlayback', $request, ReportPlaybackRequest::class, ReportPlaybackResponse::class, $headers);
    }

    /**
     * @param ListWatchHistoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listWatchHistory(ListWatchHistoryRequest|array $request, array $headers = []): ListWatchHistoryResponse
    {
        return $this->callUnary('ListWatchHistory', $request, ListWatchHistoryRequest::class, ListWatchHistoryResponse::class, $headers);
    }

    /**
     * @param RemoveWatchHistoryItemRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeWatchHistoryItem(RemoveWatchHistoryItemRequest|array $request, array $headers = []): RemoveWatchHistoryItemResponse
    {
        return $this->callUnary('RemoveWatchHistoryItem', $request, RemoveWatchHistoryItemRequest::class, RemoveWatchHistoryItemResponse::class, $headers);
    }

    /**
     * @param ClearWatchHistoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearWatchHistory(ClearWatchHistoryRequest|array $request, array $headers = []): ClearWatchHistoryResponse
    {
        return $this->callUnary('ClearWatchHistory', $request, ClearWatchHistoryRequest::class, ClearWatchHistoryResponse::class, $headers);
    }

    /**
     * @param GetWatchHistorySettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getWatchHistorySettings(GetWatchHistorySettingsRequest|array $request, array $headers = []): GetWatchHistorySettingsResponse
    {
        return $this->callUnary('GetWatchHistorySettings', $request, GetWatchHistorySettingsRequest::class, GetWatchHistorySettingsResponse::class, $headers);
    }

    /**
     * @param SetWatchHistoryPausedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setWatchHistoryPaused(SetWatchHistoryPausedRequest|array $request, array $headers = []): SetWatchHistoryPausedResponse
    {
        return $this->callUnary('SetWatchHistoryPaused', $request, SetWatchHistoryPausedRequest::class, SetWatchHistoryPausedResponse::class, $headers);
    }
}
