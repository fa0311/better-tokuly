<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Stamp\V1\AddStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\AddStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\CreatePackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\CreatePackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\DeletePackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\DeletePackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\GetCreatorProfileRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetCreatorProfileResponse;
use Tokuly\Sdk\Generated\Stamp\V1\GetPackStatsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetPackStatsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListMyPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListMyPacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\RemoveStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\RemoveStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SubmitPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SubmitPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UnpublishPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UnpublishPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UpdatePackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UpdatePackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UpdateStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UpdateStampResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.stamp.v1.StampStudioService`.
 */
final class StampStudioServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.stamp.v1.StampStudioService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetCreatorProfile' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/GetCreatorProfile', 'request' => GetCreatorProfileRequest::class, 'response' => GetCreatorProfileResponse::class],
        'ListMyPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/ListMyPacks', 'request' => ListMyPacksRequest::class, 'response' => ListMyPacksResponse::class],
        'CreatePack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/CreatePack', 'request' => CreatePackRequest::class, 'response' => CreatePackResponse::class],
        'UpdatePack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/UpdatePack', 'request' => UpdatePackRequest::class, 'response' => UpdatePackResponse::class],
        'DeletePack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/DeletePack', 'request' => DeletePackRequest::class, 'response' => DeletePackResponse::class],
        'AddStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/AddStamps', 'request' => AddStampsRequest::class, 'response' => AddStampsResponse::class],
        'UpdateStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/UpdateStamp', 'request' => UpdateStampRequest::class, 'response' => UpdateStampResponse::class],
        'RemoveStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/RemoveStamp', 'request' => RemoveStampRequest::class, 'response' => RemoveStampResponse::class],
        'ReorderStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/ReorderStamps', 'request' => ReorderStampsRequest::class, 'response' => ReorderStampsResponse::class],
        'SubmitPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/SubmitPack', 'request' => SubmitPackRequest::class, 'response' => SubmitPackResponse::class],
        'UnpublishPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/UnpublishPack', 'request' => UnpublishPackRequest::class, 'response' => UnpublishPackResponse::class],
        'GetPackStats' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampStudioService/GetPackStats', 'request' => GetPackStatsRequest::class, 'response' => GetPackStatsResponse::class],
    ];

    /**
     * @param GetCreatorProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCreatorProfile(GetCreatorProfileRequest|array $request, array $headers = []): GetCreatorProfileResponse
    {
        return $this->callUnary('GetCreatorProfile', $request, GetCreatorProfileRequest::class, GetCreatorProfileResponse::class, $headers);
    }

    /**
     * @param ListMyPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyPacks(ListMyPacksRequest|array $request, array $headers = []): ListMyPacksResponse
    {
        return $this->callUnary('ListMyPacks', $request, ListMyPacksRequest::class, ListMyPacksResponse::class, $headers);
    }

    /**
     * @param CreatePackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPack(CreatePackRequest|array $request, array $headers = []): CreatePackResponse
    {
        return $this->callUnary('CreatePack', $request, CreatePackRequest::class, CreatePackResponse::class, $headers);
    }

    /**
     * @param UpdatePackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePack(UpdatePackRequest|array $request, array $headers = []): UpdatePackResponse
    {
        return $this->callUnary('UpdatePack', $request, UpdatePackRequest::class, UpdatePackResponse::class, $headers);
    }

    /**
     * @param DeletePackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePack(DeletePackRequest|array $request, array $headers = []): DeletePackResponse
    {
        return $this->callUnary('DeletePack', $request, DeletePackRequest::class, DeletePackResponse::class, $headers);
    }

    /**
     * @param AddStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addStamps(AddStampsRequest|array $request, array $headers = []): AddStampsResponse
    {
        return $this->callUnary('AddStamps', $request, AddStampsRequest::class, AddStampsResponse::class, $headers);
    }

    /**
     * @param UpdateStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateStamp(UpdateStampRequest|array $request, array $headers = []): UpdateStampResponse
    {
        return $this->callUnary('UpdateStamp', $request, UpdateStampRequest::class, UpdateStampResponse::class, $headers);
    }

    /**
     * @param RemoveStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeStamp(RemoveStampRequest|array $request, array $headers = []): RemoveStampResponse
    {
        return $this->callUnary('RemoveStamp', $request, RemoveStampRequest::class, RemoveStampResponse::class, $headers);
    }

    /**
     * @param ReorderStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderStamps(ReorderStampsRequest|array $request, array $headers = []): ReorderStampsResponse
    {
        return $this->callUnary('ReorderStamps', $request, ReorderStampsRequest::class, ReorderStampsResponse::class, $headers);
    }

    /**
     * @param SubmitPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function submitPack(SubmitPackRequest|array $request, array $headers = []): SubmitPackResponse
    {
        return $this->callUnary('SubmitPack', $request, SubmitPackRequest::class, SubmitPackResponse::class, $headers);
    }

    /**
     * @param UnpublishPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpublishPack(UnpublishPackRequest|array $request, array $headers = []): UnpublishPackResponse
    {
        return $this->callUnary('UnpublishPack', $request, UnpublishPackRequest::class, UnpublishPackResponse::class, $headers);
    }

    /**
     * @param GetPackStatsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPackStats(GetPackStatsRequest|array $request, array $headers = []): GetPackStatsResponse
    {
        return $this->callUnary('GetPackStats', $request, GetPackStatsRequest::class, GetPackStatsResponse::class, $headers);
    }
}
