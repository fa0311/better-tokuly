<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Shorts\V1\GetFollowingFeedRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetFollowingFeedResponse;
use Tokuly\Sdk\Generated\Shorts\V1\GetForYouFeedRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetForYouFeedResponse;
use Tokuly\Sdk\Generated\Shorts\V1\GetFriendsFeedRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetFriendsFeedResponse;
use Tokuly\Sdk\Generated\Shorts\V1\MarkNotInterestedRequest;
use Tokuly\Sdk\Generated\Shorts\V1\MarkNotInterestedResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ReportPlaybackRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ReportPlaybackResponse;
use Tokuly\Sdk\Generated\Shorts\V1\UndoNotInterestedRequest;
use Tokuly\Sdk\Generated\Shorts\V1\UndoNotInterestedResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.shorts.v1.ShortFeedService`.
 */
final class ShortFeedServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.shorts.v1.ShortFeedService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetForYouFeed' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/GetForYouFeed', 'request' => GetForYouFeedRequest::class, 'response' => GetForYouFeedResponse::class],
        'GetFollowingFeed' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/GetFollowingFeed', 'request' => GetFollowingFeedRequest::class, 'response' => GetFollowingFeedResponse::class],
        'GetFriendsFeed' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/GetFriendsFeed', 'request' => GetFriendsFeedRequest::class, 'response' => GetFriendsFeedResponse::class],
        'ReportPlayback' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/ReportPlayback', 'request' => ReportPlaybackRequest::class, 'response' => ReportPlaybackResponse::class],
        'MarkNotInterested' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/MarkNotInterested', 'request' => MarkNotInterestedRequest::class, 'response' => MarkNotInterestedResponse::class],
        'UndoNotInterested' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortFeedService/UndoNotInterested', 'request' => UndoNotInterestedRequest::class, 'response' => UndoNotInterestedResponse::class],
    ];

    /**
     * @param GetForYouFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getForYouFeed(GetForYouFeedRequest|array $request, array $headers = []): GetForYouFeedResponse
    {
        return $this->callUnary('GetForYouFeed', $request, GetForYouFeedRequest::class, GetForYouFeedResponse::class, $headers);
    }

    /**
     * @param GetFollowingFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFollowingFeed(GetFollowingFeedRequest|array $request, array $headers = []): GetFollowingFeedResponse
    {
        return $this->callUnary('GetFollowingFeed', $request, GetFollowingFeedRequest::class, GetFollowingFeedResponse::class, $headers);
    }

    /**
     * @param GetFriendsFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFriendsFeed(GetFriendsFeedRequest|array $request, array $headers = []): GetFriendsFeedResponse
    {
        return $this->callUnary('GetFriendsFeed', $request, GetFriendsFeedRequest::class, GetFriendsFeedResponse::class, $headers);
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
