<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\GetHomeFeedRequest;
use Tokuly\Sdk\Generated\Video\V1\GetHomeFeedResponse;
use Tokuly\Sdk\Generated\Video\V1\GetSubscriptionsFeedRequest;
use Tokuly\Sdk\Generated\Video\V1\GetSubscriptionsFeedResponse;
use Tokuly\Sdk\Generated\Video\V1\ListRelatedVideosRequest;
use Tokuly\Sdk\Generated\Video\V1\ListRelatedVideosResponse;
use Tokuly\Sdk\Generated\Video\V1\ListTrendingRequest;
use Tokuly\Sdk\Generated\Video\V1\ListTrendingResponse;
use Tokuly\Sdk\Generated\Video\V1\MarkNotInterestedRequest;
use Tokuly\Sdk\Generated\Video\V1\MarkNotInterestedResponse;
use Tokuly\Sdk\Generated\Video\V1\UndoNotInterestedRequest;
use Tokuly\Sdk\Generated\Video\V1\UndoNotInterestedResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.VideoFeedService`.
 */
final class VideoFeedServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.VideoFeedService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetHomeFeed' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/GetHomeFeed', 'request' => GetHomeFeedRequest::class, 'response' => GetHomeFeedResponse::class],
        'GetSubscriptionsFeed' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/GetSubscriptionsFeed', 'request' => GetSubscriptionsFeedRequest::class, 'response' => GetSubscriptionsFeedResponse::class],
        'ListTrending' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/ListTrending', 'request' => ListTrendingRequest::class, 'response' => ListTrendingResponse::class],
        'ListRelatedVideos' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/ListRelatedVideos', 'request' => ListRelatedVideosRequest::class, 'response' => ListRelatedVideosResponse::class],
        'MarkNotInterested' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/MarkNotInterested', 'request' => MarkNotInterestedRequest::class, 'response' => MarkNotInterestedResponse::class],
        'UndoNotInterested' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoFeedService/UndoNotInterested', 'request' => UndoNotInterestedRequest::class, 'response' => UndoNotInterestedResponse::class],
    ];

    /**
     * @param GetHomeFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHomeFeed(GetHomeFeedRequest|array $request, array $headers = []): GetHomeFeedResponse
    {
        return $this->callUnary('GetHomeFeed', $request, GetHomeFeedRequest::class, GetHomeFeedResponse::class, $headers);
    }

    /**
     * @param GetSubscriptionsFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSubscriptionsFeed(GetSubscriptionsFeedRequest|array $request, array $headers = []): GetSubscriptionsFeedResponse
    {
        return $this->callUnary('GetSubscriptionsFeed', $request, GetSubscriptionsFeedRequest::class, GetSubscriptionsFeedResponse::class, $headers);
    }

    /**
     * @param ListTrendingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrending(ListTrendingRequest|array $request, array $headers = []): ListTrendingResponse
    {
        return $this->callUnary('ListTrending', $request, ListTrendingRequest::class, ListTrendingResponse::class, $headers);
    }

    /**
     * @param ListRelatedVideosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRelatedVideos(ListRelatedVideosRequest|array $request, array $headers = []): ListRelatedVideosResponse
    {
        return $this->callUnary('ListRelatedVideos', $request, ListRelatedVideosRequest::class, ListRelatedVideosResponse::class, $headers);
    }

    /**
     * @param MarkNotInterestedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markNotInterested(MarkNotInterestedRequest|array $request, array $headers = []): MarkNotInterestedResponse
    {
        return $this->callUnary('MarkNotInterested', $request, MarkNotInterestedRequest::class, MarkNotInterestedResponse::class, $headers);
    }

    /**
     * @param UndoNotInterestedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function undoNotInterested(UndoNotInterestedRequest|array $request, array $headers = []): UndoNotInterestedResponse
    {
        return $this->callUnary('UndoNotInterested', $request, UndoNotInterestedRequest::class, UndoNotInterestedResponse::class, $headers);
    }
}
