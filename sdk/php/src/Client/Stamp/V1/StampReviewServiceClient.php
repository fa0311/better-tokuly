<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Stamp\V1\ApprovePackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ApprovePackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListReviewQueueRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListReviewQueueResponse;
use Tokuly\Sdk\Generated\Stamp\V1\RejectPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\RejectPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SetCreatorTrustedRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SetCreatorTrustedResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SetPackFeaturedRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SetPackFeaturedResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.stamp.v1.StampReviewService`.
 */
final class StampReviewServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.stamp.v1.StampReviewService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListReviewQueue' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampReviewService/ListReviewQueue', 'request' => ListReviewQueueRequest::class, 'response' => ListReviewQueueResponse::class],
        'ApprovePack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampReviewService/ApprovePack', 'request' => ApprovePackRequest::class, 'response' => ApprovePackResponse::class],
        'RejectPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampReviewService/RejectPack', 'request' => RejectPackRequest::class, 'response' => RejectPackResponse::class],
        'SetCreatorTrusted' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampReviewService/SetCreatorTrusted', 'request' => SetCreatorTrustedRequest::class, 'response' => SetCreatorTrustedResponse::class],
        'SetPackFeatured' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampReviewService/SetPackFeatured', 'request' => SetPackFeaturedRequest::class, 'response' => SetPackFeaturedResponse::class],
    ];

    /**
     * @param ListReviewQueueRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReviewQueue(ListReviewQueueRequest|array $request, array $headers = []): ListReviewQueueResponse
    {
        return $this->callUnary('ListReviewQueue', $request, ListReviewQueueRequest::class, ListReviewQueueResponse::class, $headers);
    }

    /**
     * @param ApprovePackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approvePack(ApprovePackRequest|array $request, array $headers = []): ApprovePackResponse
    {
        return $this->callUnary('ApprovePack', $request, ApprovePackRequest::class, ApprovePackResponse::class, $headers);
    }

    /**
     * @param RejectPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rejectPack(RejectPackRequest|array $request, array $headers = []): RejectPackResponse
    {
        return $this->callUnary('RejectPack', $request, RejectPackRequest::class, RejectPackResponse::class, $headers);
    }

    /**
     * @param SetCreatorTrustedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setCreatorTrusted(SetCreatorTrustedRequest|array $request, array $headers = []): SetCreatorTrustedResponse
    {
        return $this->callUnary('SetCreatorTrusted', $request, SetCreatorTrustedRequest::class, SetCreatorTrustedResponse::class, $headers);
    }

    /**
     * @param SetPackFeaturedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setPackFeatured(SetPackFeaturedRequest|array $request, array $headers = []): SetPackFeaturedResponse
    {
        return $this->callUnary('SetPackFeatured', $request, SetPackFeaturedRequest::class, SetPackFeaturedResponse::class, $headers);
    }
}
