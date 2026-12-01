<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppReviewsRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppReviewsResponse;
use Tokuly\Sdk\Generated\Dev\V1\ReviewMiniAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\ReviewMiniAppResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.MiniAppReviewService`.
 */
final class MiniAppReviewServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.MiniAppReviewService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMiniAppReviews' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppReviewService/ListMiniAppReviews', 'request' => ListMiniAppReviewsRequest::class, 'response' => ListMiniAppReviewsResponse::class],
        'ReviewMiniApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppReviewService/ReviewMiniApp', 'request' => ReviewMiniAppRequest::class, 'response' => ReviewMiniAppResponse::class],
    ];

    /**
     * @param ListMiniAppReviewsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMiniAppReviews(ListMiniAppReviewsRequest|array $request, array $headers = []): ListMiniAppReviewsResponse
    {
        return $this->callUnary('ListMiniAppReviews', $request, ListMiniAppReviewsRequest::class, ListMiniAppReviewsResponse::class, $headers);
    }

    /**
     * @param ReviewMiniAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reviewMiniApp(ReviewMiniAppRequest|array $request, array $headers = []): ReviewMiniAppResponse
    {
        return $this->callUnary('ReviewMiniApp', $request, ReviewMiniAppRequest::class, ReviewMiniAppResponse::class, $headers);
    }
}
