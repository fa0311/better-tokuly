<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\AddSubtitleRequest;
use Tokuly\Sdk\Generated\Video\V1\AddSubtitleResponse;
use Tokuly\Sdk\Generated\Video\V1\BatchGetVideosRequest;
use Tokuly\Sdk\Generated\Video\V1\BatchGetVideosResponse;
use Tokuly\Sdk\Generated\Video\V1\CreateVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\CreateVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\DeleteSubtitleRequest;
use Tokuly\Sdk\Generated\Video\V1\DeleteSubtitleResponse;
use Tokuly\Sdk\Generated\Video\V1\DeleteVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\DeleteVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\GetVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\GetVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\ListStudioVideosRequest;
use Tokuly\Sdk\Generated\Video\V1\ListStudioVideosResponse;
use Tokuly\Sdk\Generated\Video\V1\ListSubtitlesRequest;
use Tokuly\Sdk\Generated\Video\V1\ListSubtitlesResponse;
use Tokuly\Sdk\Generated\Video\V1\PublishVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\PublishVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\RateVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\RateVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\SuggestGamesRequest;
use Tokuly\Sdk\Generated\Video\V1\SuggestGamesResponse;
use Tokuly\Sdk\Generated\Video\V1\UnpublishVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\UnpublishVideoResponse;
use Tokuly\Sdk\Generated\Video\V1\UpdateSubtitleRequest;
use Tokuly\Sdk\Generated\Video\V1\UpdateSubtitleResponse;
use Tokuly\Sdk\Generated\Video\V1\UpdateVideoRequest;
use Tokuly\Sdk\Generated\Video\V1\UpdateVideoResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.VideoService`.
 */
final class VideoServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.VideoService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/CreateVideo', 'request' => CreateVideoRequest::class, 'response' => CreateVideoResponse::class],
        'UpdateVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/UpdateVideo', 'request' => UpdateVideoRequest::class, 'response' => UpdateVideoResponse::class],
        'PublishVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/PublishVideo', 'request' => PublishVideoRequest::class, 'response' => PublishVideoResponse::class],
        'UnpublishVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/UnpublishVideo', 'request' => UnpublishVideoRequest::class, 'response' => UnpublishVideoResponse::class],
        'DeleteVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/DeleteVideo', 'request' => DeleteVideoRequest::class, 'response' => DeleteVideoResponse::class],
        'GetVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/GetVideo', 'request' => GetVideoRequest::class, 'response' => GetVideoResponse::class],
        'BatchGetVideos' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/BatchGetVideos', 'request' => BatchGetVideosRequest::class, 'response' => BatchGetVideosResponse::class],
        'ListStudioVideos' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/ListStudioVideos', 'request' => ListStudioVideosRequest::class, 'response' => ListStudioVideosResponse::class],
        'RateVideo' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/RateVideo', 'request' => RateVideoRequest::class, 'response' => RateVideoResponse::class],
        'SuggestGames' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/SuggestGames', 'request' => SuggestGamesRequest::class, 'response' => SuggestGamesResponse::class],
        'AddSubtitle' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/AddSubtitle', 'request' => AddSubtitleRequest::class, 'response' => AddSubtitleResponse::class],
        'UpdateSubtitle' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/UpdateSubtitle', 'request' => UpdateSubtitleRequest::class, 'response' => UpdateSubtitleResponse::class],
        'DeleteSubtitle' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/DeleteSubtitle', 'request' => DeleteSubtitleRequest::class, 'response' => DeleteSubtitleResponse::class],
        'ListSubtitles' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.VideoService/ListSubtitles', 'request' => ListSubtitlesRequest::class, 'response' => ListSubtitlesResponse::class],
    ];

    /**
     * @param CreateVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createVideo(CreateVideoRequest|array $request, array $headers = []): CreateVideoResponse
    {
        return $this->callUnary('CreateVideo', $request, CreateVideoRequest::class, CreateVideoResponse::class, $headers);
    }

    /**
     * @param UpdateVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateVideo(UpdateVideoRequest|array $request, array $headers = []): UpdateVideoResponse
    {
        return $this->callUnary('UpdateVideo', $request, UpdateVideoRequest::class, UpdateVideoResponse::class, $headers);
    }

    /**
     * @param PublishVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function publishVideo(PublishVideoRequest|array $request, array $headers = []): PublishVideoResponse
    {
        return $this->callUnary('PublishVideo', $request, PublishVideoRequest::class, PublishVideoResponse::class, $headers);
    }

    /**
     * @param UnpublishVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpublishVideo(UnpublishVideoRequest|array $request, array $headers = []): UnpublishVideoResponse
    {
        return $this->callUnary('UnpublishVideo', $request, UnpublishVideoRequest::class, UnpublishVideoResponse::class, $headers);
    }

    /**
     * @param DeleteVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteVideo(DeleteVideoRequest|array $request, array $headers = []): DeleteVideoResponse
    {
        return $this->callUnary('DeleteVideo', $request, DeleteVideoRequest::class, DeleteVideoResponse::class, $headers);
    }

    /**
     * @param GetVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getVideo(GetVideoRequest|array $request, array $headers = []): GetVideoResponse
    {
        return $this->callUnary('GetVideo', $request, GetVideoRequest::class, GetVideoResponse::class, $headers);
    }

    /**
     * @param BatchGetVideosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetVideos(BatchGetVideosRequest|array $request, array $headers = []): BatchGetVideosResponse
    {
        return $this->callUnary('BatchGetVideos', $request, BatchGetVideosRequest::class, BatchGetVideosResponse::class, $headers);
    }

    /**
     * @param ListStudioVideosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStudioVideos(ListStudioVideosRequest|array $request, array $headers = []): ListStudioVideosResponse
    {
        return $this->callUnary('ListStudioVideos', $request, ListStudioVideosRequest::class, ListStudioVideosResponse::class, $headers);
    }

    /**
     * @param RateVideoRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rateVideo(RateVideoRequest|array $request, array $headers = []): RateVideoResponse
    {
        return $this->callUnary('RateVideo', $request, RateVideoRequest::class, RateVideoResponse::class, $headers);
    }

    /**
     * @param SuggestGamesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggestGames(SuggestGamesRequest|array $request, array $headers = []): SuggestGamesResponse
    {
        return $this->callUnary('SuggestGames', $request, SuggestGamesRequest::class, SuggestGamesResponse::class, $headers);
    }

    /**
     * @param AddSubtitleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addSubtitle(AddSubtitleRequest|array $request, array $headers = []): AddSubtitleResponse
    {
        return $this->callUnary('AddSubtitle', $request, AddSubtitleRequest::class, AddSubtitleResponse::class, $headers);
    }

    /**
     * @param UpdateSubtitleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSubtitle(UpdateSubtitleRequest|array $request, array $headers = []): UpdateSubtitleResponse
    {
        return $this->callUnary('UpdateSubtitle', $request, UpdateSubtitleRequest::class, UpdateSubtitleResponse::class, $headers);
    }

    /**
     * @param DeleteSubtitleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteSubtitle(DeleteSubtitleRequest|array $request, array $headers = []): DeleteSubtitleResponse
    {
        return $this->callUnary('DeleteSubtitle', $request, DeleteSubtitleRequest::class, DeleteSubtitleResponse::class, $headers);
    }

    /**
     * @param ListSubtitlesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSubtitles(ListSubtitlesRequest|array $request, array $headers = []): ListSubtitlesResponse
    {
        return $this->callUnary('ListSubtitles', $request, ListSubtitlesRequest::class, ListSubtitlesResponse::class, $headers);
    }
}
