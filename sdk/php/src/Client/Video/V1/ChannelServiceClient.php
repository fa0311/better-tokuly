<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Video\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Video\V1\CheckChannelHandleRequest;
use Tokuly\Sdk\Generated\Video\V1\CheckChannelHandleResponse;
use Tokuly\Sdk\Generated\Video\V1\CreateChannelRequest;
use Tokuly\Sdk\Generated\Video\V1\CreateChannelResponse;
use Tokuly\Sdk\Generated\Video\V1\DeleteChannelRequest;
use Tokuly\Sdk\Generated\Video\V1\DeleteChannelResponse;
use Tokuly\Sdk\Generated\Video\V1\GetChannelPageRequest;
use Tokuly\Sdk\Generated\Video\V1\GetChannelPageResponse;
use Tokuly\Sdk\Generated\Video\V1\GetChannelRequest;
use Tokuly\Sdk\Generated\Video\V1\GetChannelResponse;
use Tokuly\Sdk\Generated\Video\V1\ListChannelVideosRequest;
use Tokuly\Sdk\Generated\Video\V1\ListChannelVideosResponse;
use Tokuly\Sdk\Generated\Video\V1\ListMyChannelsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListMyChannelsResponse;
use Tokuly\Sdk\Generated\Video\V1\ListRecommendedChannelsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListRecommendedChannelsResponse;
use Tokuly\Sdk\Generated\Video\V1\ListSubscribersRequest;
use Tokuly\Sdk\Generated\Video\V1\ListSubscribersResponse;
use Tokuly\Sdk\Generated\Video\V1\ListSubscriptionsRequest;
use Tokuly\Sdk\Generated\Video\V1\ListSubscriptionsResponse;
use Tokuly\Sdk\Generated\Video\V1\SetDefaultChannelRequest;
use Tokuly\Sdk\Generated\Video\V1\SetDefaultChannelResponse;
use Tokuly\Sdk\Generated\Video\V1\SubscribeRequest;
use Tokuly\Sdk\Generated\Video\V1\SubscribeResponse;
use Tokuly\Sdk\Generated\Video\V1\UnsubscribeRequest;
use Tokuly\Sdk\Generated\Video\V1\UnsubscribeResponse;
use Tokuly\Sdk\Generated\Video\V1\UpdateChannelRequest;
use Tokuly\Sdk\Generated\Video\V1\UpdateChannelResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.video.v1.ChannelService`.
 */
final class ChannelServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.video.v1.ChannelService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateChannel' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/CreateChannel', 'request' => CreateChannelRequest::class, 'response' => CreateChannelResponse::class],
        'UpdateChannel' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/UpdateChannel', 'request' => UpdateChannelRequest::class, 'response' => UpdateChannelResponse::class],
        'DeleteChannel' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/DeleteChannel', 'request' => DeleteChannelRequest::class, 'response' => DeleteChannelResponse::class],
        'ListMyChannels' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/ListMyChannels', 'request' => ListMyChannelsRequest::class, 'response' => ListMyChannelsResponse::class],
        'SetDefaultChannel' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/SetDefaultChannel', 'request' => SetDefaultChannelRequest::class, 'response' => SetDefaultChannelResponse::class],
        'CheckChannelHandle' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/CheckChannelHandle', 'request' => CheckChannelHandleRequest::class, 'response' => CheckChannelHandleResponse::class],
        'GetChannel' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/GetChannel', 'request' => GetChannelRequest::class, 'response' => GetChannelResponse::class],
        'GetChannelPage' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/GetChannelPage', 'request' => GetChannelPageRequest::class, 'response' => GetChannelPageResponse::class],
        'ListChannelVideos' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/ListChannelVideos', 'request' => ListChannelVideosRequest::class, 'response' => ListChannelVideosResponse::class],
        'Subscribe' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/Subscribe', 'request' => SubscribeRequest::class, 'response' => SubscribeResponse::class],
        'Unsubscribe' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/Unsubscribe', 'request' => UnsubscribeRequest::class, 'response' => UnsubscribeResponse::class],
        'ListSubscriptions' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/ListSubscriptions', 'request' => ListSubscriptionsRequest::class, 'response' => ListSubscriptionsResponse::class],
        'ListSubscribers' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/ListSubscribers', 'request' => ListSubscribersRequest::class, 'response' => ListSubscribersResponse::class],
        'ListRecommendedChannels' => ['kind' => 'unary', 'path' => '/tokuly.video.v1.ChannelService/ListRecommendedChannels', 'request' => ListRecommendedChannelsRequest::class, 'response' => ListRecommendedChannelsResponse::class],
    ];

    /**
     * @param CreateChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createChannel(CreateChannelRequest|array $request, array $headers = []): CreateChannelResponse
    {
        return $this->callUnary('CreateChannel', $request, CreateChannelRequest::class, CreateChannelResponse::class, $headers);
    }

    /**
     * @param UpdateChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateChannel(UpdateChannelRequest|array $request, array $headers = []): UpdateChannelResponse
    {
        return $this->callUnary('UpdateChannel', $request, UpdateChannelRequest::class, UpdateChannelResponse::class, $headers);
    }

    /**
     * @param DeleteChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteChannel(DeleteChannelRequest|array $request, array $headers = []): DeleteChannelResponse
    {
        return $this->callUnary('DeleteChannel', $request, DeleteChannelRequest::class, DeleteChannelResponse::class, $headers);
    }

    /**
     * @param ListMyChannelsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyChannels(ListMyChannelsRequest|array $request, array $headers = []): ListMyChannelsResponse
    {
        return $this->callUnary('ListMyChannels', $request, ListMyChannelsRequest::class, ListMyChannelsResponse::class, $headers);
    }

    /**
     * @param SetDefaultChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setDefaultChannel(SetDefaultChannelRequest|array $request, array $headers = []): SetDefaultChannelResponse
    {
        return $this->callUnary('SetDefaultChannel', $request, SetDefaultChannelRequest::class, SetDefaultChannelResponse::class, $headers);
    }

    /**
     * @param CheckChannelHandleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkChannelHandle(CheckChannelHandleRequest|array $request, array $headers = []): CheckChannelHandleResponse
    {
        return $this->callUnary('CheckChannelHandle', $request, CheckChannelHandleRequest::class, CheckChannelHandleResponse::class, $headers);
    }

    /**
     * @param GetChannelRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannel(GetChannelRequest|array $request, array $headers = []): GetChannelResponse
    {
        return $this->callUnary('GetChannel', $request, GetChannelRequest::class, GetChannelResponse::class, $headers);
    }

    /**
     * @param GetChannelPageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getChannelPage(GetChannelPageRequest|array $request, array $headers = []): GetChannelPageResponse
    {
        return $this->callUnary('GetChannelPage', $request, GetChannelPageRequest::class, GetChannelPageResponse::class, $headers);
    }

    /**
     * @param ListChannelVideosRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannelVideos(ListChannelVideosRequest|array $request, array $headers = []): ListChannelVideosResponse
    {
        return $this->callUnary('ListChannelVideos', $request, ListChannelVideosRequest::class, ListChannelVideosResponse::class, $headers);
    }

    /**
     * @param SubscribeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function subscribe(SubscribeRequest|array $request, array $headers = []): SubscribeResponse
    {
        return $this->callUnary('Subscribe', $request, SubscribeRequest::class, SubscribeResponse::class, $headers);
    }

    /**
     * @param UnsubscribeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unsubscribe(UnsubscribeRequest|array $request, array $headers = []): UnsubscribeResponse
    {
        return $this->callUnary('Unsubscribe', $request, UnsubscribeRequest::class, UnsubscribeResponse::class, $headers);
    }

    /**
     * @param ListSubscriptionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSubscriptions(ListSubscriptionsRequest|array $request, array $headers = []): ListSubscriptionsResponse
    {
        return $this->callUnary('ListSubscriptions', $request, ListSubscriptionsRequest::class, ListSubscriptionsResponse::class, $headers);
    }

    /**
     * @param ListSubscribersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSubscribers(ListSubscribersRequest|array $request, array $headers = []): ListSubscribersResponse
    {
        return $this->callUnary('ListSubscribers', $request, ListSubscribersRequest::class, ListSubscribersResponse::class, $headers);
    }

    /**
     * @param ListRecommendedChannelsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRecommendedChannels(ListRecommendedChannelsRequest|array $request, array $headers = []): ListRecommendedChannelsResponse
    {
        return $this->callUnary('ListRecommendedChannels', $request, ListRecommendedChannelsRequest::class, ListRecommendedChannelsResponse::class, $headers);
    }
}
