<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\GetMapStoryTrayRequest;
use Tokuly\Sdk\Generated\Feed\V1\GetMapStoryTrayResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListMapStoriesRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListMapStoriesResponse;
use Tokuly\Sdk\Generated\Feed\V1\MarkMapStorySeenRequest;
use Tokuly\Sdk\Generated\Feed\V1\MarkMapStorySeenResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.MapStoryService`.
 */
final class MapStoryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.MapStoryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMapStories' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.MapStoryService/ListMapStories', 'request' => ListMapStoriesRequest::class, 'response' => ListMapStoriesResponse::class],
        'GetMapStoryTray' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.MapStoryService/GetMapStoryTray', 'request' => GetMapStoryTrayRequest::class, 'response' => GetMapStoryTrayResponse::class],
        'MarkMapStorySeen' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.MapStoryService/MarkMapStorySeen', 'request' => MarkMapStorySeenRequest::class, 'response' => MarkMapStorySeenResponse::class],
    ];

    /**
     * @param ListMapStoriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMapStories(ListMapStoriesRequest|array $request, array $headers = []): ListMapStoriesResponse
    {
        return $this->callUnary('ListMapStories', $request, ListMapStoriesRequest::class, ListMapStoriesResponse::class, $headers);
    }

    /**
     * @param GetMapStoryTrayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMapStoryTray(GetMapStoryTrayRequest|array $request, array $headers = []): GetMapStoryTrayResponse
    {
        return $this->callUnary('GetMapStoryTray', $request, GetMapStoryTrayRequest::class, GetMapStoryTrayResponse::class, $headers);
    }

    /**
     * @param MarkMapStorySeenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markMapStorySeen(MarkMapStorySeenRequest|array $request, array $headers = []): MarkMapStorySeenResponse
    {
        return $this->callUnary('MarkMapStorySeen', $request, MarkMapStorySeenRequest::class, MarkMapStorySeenResponse::class, $headers);
    }
}
