<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\ListHomeFeedRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListHomeFeedResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.HomeFeedService`.
 */
final class HomeFeedServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.HomeFeedService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListHomeFeed' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.HomeFeedService/ListHomeFeed', 'request' => ListHomeFeedRequest::class, 'response' => ListHomeFeedResponse::class],
    ];

    /**
     * @param ListHomeFeedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listHomeFeed(ListHomeFeedRequest|array $request, array $headers = []): ListHomeFeedResponse
    {
        return $this->callUnary('ListHomeFeed', $request, ListHomeFeedRequest::class, ListHomeFeedResponse::class, $headers);
    }
}
