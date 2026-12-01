<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Shorts\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Shorts\V1\GetHashtagRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetHashtagResponse;
use Tokuly\Sdk\Generated\Shorts\V1\GetSoundRequest;
use Tokuly\Sdk\Generated\Shorts\V1\GetSoundResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListChannelShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListChannelShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListHashtagShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListHashtagShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListSoundShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListSoundShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListTrendingHashtagsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListTrendingHashtagsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\ListUserShortsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\ListUserShortsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\SuggestHashtagsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\SuggestHashtagsResponse;
use Tokuly\Sdk\Generated\Shorts\V1\SuggestSoundsRequest;
use Tokuly\Sdk\Generated\Shorts\V1\SuggestSoundsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.shorts.v1.ShortDiscoveryService`.
 */
final class ShortDiscoveryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.shorts.v1.ShortDiscoveryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListChannelShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/ListChannelShorts', 'request' => ListChannelShortsRequest::class, 'response' => ListChannelShortsResponse::class],
        'ListUserShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/ListUserShorts', 'request' => ListUserShortsRequest::class, 'response' => ListUserShortsResponse::class],
        'GetHashtag' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/GetHashtag', 'request' => GetHashtagRequest::class, 'response' => GetHashtagResponse::class],
        'ListHashtagShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/ListHashtagShorts', 'request' => ListHashtagShortsRequest::class, 'response' => ListHashtagShortsResponse::class],
        'ListTrendingHashtags' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/ListTrendingHashtags', 'request' => ListTrendingHashtagsRequest::class, 'response' => ListTrendingHashtagsResponse::class],
        'SuggestHashtags' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/SuggestHashtags', 'request' => SuggestHashtagsRequest::class, 'response' => SuggestHashtagsResponse::class],
        'GetSound' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/GetSound', 'request' => GetSoundRequest::class, 'response' => GetSoundResponse::class],
        'ListSoundShorts' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/ListSoundShorts', 'request' => ListSoundShortsRequest::class, 'response' => ListSoundShortsResponse::class],
        'SuggestSounds' => ['kind' => 'unary', 'path' => '/tokuly.shorts.v1.ShortDiscoveryService/SuggestSounds', 'request' => SuggestSoundsRequest::class, 'response' => SuggestSoundsResponse::class],
    ];

    /**
     * @param ListChannelShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listChannelShorts(ListChannelShortsRequest|array $request, array $headers = []): ListChannelShortsResponse
    {
        return $this->callUnary('ListChannelShorts', $request, ListChannelShortsRequest::class, ListChannelShortsResponse::class, $headers);
    }

    /**
     * @param ListUserShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserShorts(ListUserShortsRequest|array $request, array $headers = []): ListUserShortsResponse
    {
        return $this->callUnary('ListUserShorts', $request, ListUserShortsRequest::class, ListUserShortsResponse::class, $headers);
    }

    /**
     * @param GetHashtagRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHashtag(GetHashtagRequest|array $request, array $headers = []): GetHashtagResponse
    {
        return $this->callUnary('GetHashtag', $request, GetHashtagRequest::class, GetHashtagResponse::class, $headers);
    }

    /**
     * @param ListHashtagShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listHashtagShorts(ListHashtagShortsRequest|array $request, array $headers = []): ListHashtagShortsResponse
    {
        return $this->callUnary('ListHashtagShorts', $request, ListHashtagShortsRequest::class, ListHashtagShortsResponse::class, $headers);
    }

    /**
     * @param ListTrendingHashtagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrendingHashtags(ListTrendingHashtagsRequest|array $request, array $headers = []): ListTrendingHashtagsResponse
    {
        return $this->callUnary('ListTrendingHashtags', $request, ListTrendingHashtagsRequest::class, ListTrendingHashtagsResponse::class, $headers);
    }

    /**
     * @param SuggestHashtagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggestHashtags(SuggestHashtagsRequest|array $request, array $headers = []): SuggestHashtagsResponse
    {
        return $this->callUnary('SuggestHashtags', $request, SuggestHashtagsRequest::class, SuggestHashtagsResponse::class, $headers);
    }

    /**
     * @param GetSoundRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSound(GetSoundRequest|array $request, array $headers = []): GetSoundResponse
    {
        return $this->callUnary('GetSound', $request, GetSoundRequest::class, GetSoundResponse::class, $headers);
    }

    /**
     * @param ListSoundShortsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSoundShorts(ListSoundShortsRequest|array $request, array $headers = []): ListSoundShortsResponse
    {
        return $this->callUnary('ListSoundShorts', $request, ListSoundShortsRequest::class, ListSoundShortsResponse::class, $headers);
    }

    /**
     * @param SuggestSoundsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suggestSounds(SuggestSoundsRequest|array $request, array $headers = []): SuggestSoundsResponse
    {
        return $this->callUnary('SuggestSounds', $request, SuggestSoundsRequest::class, SuggestSoundsResponse::class, $headers);
    }
}
