<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Media\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Media\V1\AbortUploadRequest;
use Tokuly\Sdk\Generated\Media\V1\AbortUploadResponse;
use Tokuly\Sdk\Generated\Media\V1\BatchGetAssetsRequest;
use Tokuly\Sdk\Generated\Media\V1\BatchGetAssetsResponse;
use Tokuly\Sdk\Generated\Media\V1\CompleteUploadRequest;
use Tokuly\Sdk\Generated\Media\V1\CompleteUploadResponse;
use Tokuly\Sdk\Generated\Media\V1\CreateUploadRequest;
use Tokuly\Sdk\Generated\Media\V1\CreateUploadResponse;
use Tokuly\Sdk\Generated\Media\V1\DeleteAssetRequest;
use Tokuly\Sdk\Generated\Media\V1\DeleteAssetResponse;
use Tokuly\Sdk\Generated\Media\V1\GetAssetRequest;
use Tokuly\Sdk\Generated\Media\V1\GetAssetResponse;
use Tokuly\Sdk\Generated\Media\V1\GetLinkPreviewRequest;
use Tokuly\Sdk\Generated\Media\V1\GetLinkPreviewResponse;
use Tokuly\Sdk\Generated\Media\V1\GetUploadPartsRequest;
use Tokuly\Sdk\Generated\Media\V1\GetUploadPartsResponse;
use Tokuly\Sdk\Generated\Media\V1\WatchAssetRequest;
use Tokuly\Sdk\Generated\Media\V1\WatchAssetResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.media.v1.MediaService`.
 */
final class MediaServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.media.v1.MediaService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateUpload' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/CreateUpload', 'request' => CreateUploadRequest::class, 'response' => CreateUploadResponse::class],
        'GetUploadParts' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/GetUploadParts', 'request' => GetUploadPartsRequest::class, 'response' => GetUploadPartsResponse::class],
        'CompleteUpload' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/CompleteUpload', 'request' => CompleteUploadRequest::class, 'response' => CompleteUploadResponse::class],
        'AbortUpload' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/AbortUpload', 'request' => AbortUploadRequest::class, 'response' => AbortUploadResponse::class],
        'GetAsset' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/GetAsset', 'request' => GetAssetRequest::class, 'response' => GetAssetResponse::class],
        'BatchGetAssets' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/BatchGetAssets', 'request' => BatchGetAssetsRequest::class, 'response' => BatchGetAssetsResponse::class],
        'WatchAsset' => ['kind' => 'server_streaming', 'path' => '/tokuly.media.v1.MediaService/WatchAsset', 'request' => WatchAssetRequest::class, 'response' => WatchAssetResponse::class],
        'DeleteAsset' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/DeleteAsset', 'request' => DeleteAssetRequest::class, 'response' => DeleteAssetResponse::class],
        'GetLinkPreview' => ['kind' => 'unary', 'path' => '/tokuly.media.v1.MediaService/GetLinkPreview', 'request' => GetLinkPreviewRequest::class, 'response' => GetLinkPreviewResponse::class],
    ];

    /**
     * @param CreateUploadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createUpload(CreateUploadRequest|array $request, array $headers = []): CreateUploadResponse
    {
        return $this->callUnary('CreateUpload', $request, CreateUploadRequest::class, CreateUploadResponse::class, $headers);
    }

    /**
     * @param GetUploadPartsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUploadParts(GetUploadPartsRequest|array $request, array $headers = []): GetUploadPartsResponse
    {
        return $this->callUnary('GetUploadParts', $request, GetUploadPartsRequest::class, GetUploadPartsResponse::class, $headers);
    }

    /**
     * @param CompleteUploadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function completeUpload(CompleteUploadRequest|array $request, array $headers = []): CompleteUploadResponse
    {
        return $this->callUnary('CompleteUpload', $request, CompleteUploadRequest::class, CompleteUploadResponse::class, $headers);
    }

    /**
     * @param AbortUploadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function abortUpload(AbortUploadRequest|array $request, array $headers = []): AbortUploadResponse
    {
        return $this->callUnary('AbortUpload', $request, AbortUploadRequest::class, AbortUploadResponse::class, $headers);
    }

    /**
     * @param GetAssetRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAsset(GetAssetRequest|array $request, array $headers = []): GetAssetResponse
    {
        return $this->callUnary('GetAsset', $request, GetAssetRequest::class, GetAssetResponse::class, $headers);
    }

    /**
     * @param BatchGetAssetsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetAssets(BatchGetAssetsRequest|array $request, array $headers = []): BatchGetAssetsResponse
    {
        return $this->callUnary('BatchGetAssets', $request, BatchGetAssetsRequest::class, BatchGetAssetsResponse::class, $headers);
    }

    /**
     * @param WatchAssetRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     * @return iterable<WatchAssetResponse>
     */
    public function watchAsset(WatchAssetRequest|array $request, array $headers = []): iterable
    {
        yield from $this->callServerStreaming('WatchAsset', $request, WatchAssetRequest::class, WatchAssetResponse::class, $headers);
    }

    /**
     * @param DeleteAssetRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteAsset(DeleteAssetRequest|array $request, array $headers = []): DeleteAssetResponse
    {
        return $this->callUnary('DeleteAsset', $request, DeleteAssetRequest::class, DeleteAssetResponse::class, $headers);
    }

    /**
     * @param GetLinkPreviewRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getLinkPreview(GetLinkPreviewRequest|array $request, array $headers = []): GetLinkPreviewResponse
    {
        return $this->callUnary('GetLinkPreview', $request, GetLinkPreviewRequest::class, GetLinkPreviewResponse::class, $headers);
    }
}
