<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Stamp\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Stamp\V1\ClearRecentStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ClearRecentStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\CreatePersonalStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\CreatePersonalStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\CutOutSubjectRequest;
use Tokuly\Sdk\Generated\Stamp\V1\CutOutSubjectResponse;
use Tokuly\Sdk\Generated\Stamp\V1\DeletePersonalStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\DeletePersonalStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\FavoriteStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\FavoriteStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\GetLibraryRequest;
use Tokuly\Sdk\Generated\Stamp\V1\GetLibraryResponse;
use Tokuly\Sdk\Generated\Stamp\V1\InstallPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\InstallPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListFavoriteStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListFavoriteStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListInstalledPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListInstalledPacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListPersonalStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListPersonalStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListPurchasedPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListPurchasedPacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListRecentStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListRecentStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ListUsageLogRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ListUsageLogResponse;
use Tokuly\Sdk\Generated\Stamp\V1\PurchasePackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\PurchasePackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderInstalledPacksRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderInstalledPacksResponse;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderPersonalStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\ReorderPersonalStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SaveStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SaveStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\SearchLibraryStampsRequest;
use Tokuly\Sdk\Generated\Stamp\V1\SearchLibraryStampsResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UnfavoriteStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UnfavoriteStampResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UninstallPackRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UninstallPackResponse;
use Tokuly\Sdk\Generated\Stamp\V1\UpdatePersonalStampRequest;
use Tokuly\Sdk\Generated\Stamp\V1\UpdatePersonalStampResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.stamp.v1.StampLibraryService`.
 */
final class StampLibraryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.stamp.v1.StampLibraryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetLibrary' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/GetLibrary', 'request' => GetLibraryRequest::class, 'response' => GetLibraryResponse::class],
        'ListInstalledPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListInstalledPacks', 'request' => ListInstalledPacksRequest::class, 'response' => ListInstalledPacksResponse::class],
        'InstallPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/InstallPack', 'request' => InstallPackRequest::class, 'response' => InstallPackResponse::class],
        'UninstallPack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/UninstallPack', 'request' => UninstallPackRequest::class, 'response' => UninstallPackResponse::class],
        'ReorderInstalledPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks', 'request' => ReorderInstalledPacksRequest::class, 'response' => ReorderInstalledPacksResponse::class],
        'PurchasePack' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/PurchasePack', 'request' => PurchasePackRequest::class, 'response' => PurchasePackResponse::class],
        'ListPurchasedPacks' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks', 'request' => ListPurchasedPacksRequest::class, 'response' => ListPurchasedPacksResponse::class],
        'ListFavoriteStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps', 'request' => ListFavoriteStampsRequest::class, 'response' => ListFavoriteStampsResponse::class],
        'FavoriteStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/FavoriteStamp', 'request' => FavoriteStampRequest::class, 'response' => FavoriteStampResponse::class],
        'UnfavoriteStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp', 'request' => UnfavoriteStampRequest::class, 'response' => UnfavoriteStampResponse::class],
        'ListRecentStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListRecentStamps', 'request' => ListRecentStampsRequest::class, 'response' => ListRecentStampsResponse::class],
        'ClearRecentStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ClearRecentStamps', 'request' => ClearRecentStampsRequest::class, 'response' => ClearRecentStampsResponse::class],
        'SaveStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/SaveStamp', 'request' => SaveStampRequest::class, 'response' => SaveStampResponse::class],
        'CutOutSubject' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/CutOutSubject', 'request' => CutOutSubjectRequest::class, 'response' => CutOutSubjectResponse::class],
        'CreatePersonalStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp', 'request' => CreatePersonalStampRequest::class, 'response' => CreatePersonalStampResponse::class],
        'ListPersonalStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListPersonalStamps', 'request' => ListPersonalStampsRequest::class, 'response' => ListPersonalStampsResponse::class],
        'UpdatePersonalStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp', 'request' => UpdatePersonalStampRequest::class, 'response' => UpdatePersonalStampResponse::class],
        'DeletePersonalStamp' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp', 'request' => DeletePersonalStampRequest::class, 'response' => DeletePersonalStampResponse::class],
        'ReorderPersonalStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps', 'request' => ReorderPersonalStampsRequest::class, 'response' => ReorderPersonalStampsResponse::class],
        'SearchLibraryStamps' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps', 'request' => SearchLibraryStampsRequest::class, 'response' => SearchLibraryStampsResponse::class],
        'ListUsageLog' => ['kind' => 'unary', 'path' => '/tokuly.stamp.v1.StampLibraryService/ListUsageLog', 'request' => ListUsageLogRequest::class, 'response' => ListUsageLogResponse::class],
    ];

    /**
     * @param GetLibraryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getLibrary(GetLibraryRequest|array $request, array $headers = []): GetLibraryResponse
    {
        return $this->callUnary('GetLibrary', $request, GetLibraryRequest::class, GetLibraryResponse::class, $headers);
    }

    /**
     * @param ListInstalledPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listInstalledPacks(ListInstalledPacksRequest|array $request, array $headers = []): ListInstalledPacksResponse
    {
        return $this->callUnary('ListInstalledPacks', $request, ListInstalledPacksRequest::class, ListInstalledPacksResponse::class, $headers);
    }

    /**
     * @param InstallPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function installPack(InstallPackRequest|array $request, array $headers = []): InstallPackResponse
    {
        return $this->callUnary('InstallPack', $request, InstallPackRequest::class, InstallPackResponse::class, $headers);
    }

    /**
     * @param UninstallPackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function uninstallPack(UninstallPackRequest|array $request, array $headers = []): UninstallPackResponse
    {
        return $this->callUnary('UninstallPack', $request, UninstallPackRequest::class, UninstallPackResponse::class, $headers);
    }

    /**
     * @param ReorderInstalledPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderInstalledPacks(ReorderInstalledPacksRequest|array $request, array $headers = []): ReorderInstalledPacksResponse
    {
        return $this->callUnary('ReorderInstalledPacks', $request, ReorderInstalledPacksRequest::class, ReorderInstalledPacksResponse::class, $headers);
    }

    /**
     * @param PurchasePackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function purchasePack(PurchasePackRequest|array $request, array $headers = []): PurchasePackResponse
    {
        return $this->callUnary('PurchasePack', $request, PurchasePackRequest::class, PurchasePackResponse::class, $headers);
    }

    /**
     * @param ListPurchasedPacksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPurchasedPacks(ListPurchasedPacksRequest|array $request, array $headers = []): ListPurchasedPacksResponse
    {
        return $this->callUnary('ListPurchasedPacks', $request, ListPurchasedPacksRequest::class, ListPurchasedPacksResponse::class, $headers);
    }

    /**
     * @param ListFavoriteStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFavoriteStamps(ListFavoriteStampsRequest|array $request, array $headers = []): ListFavoriteStampsResponse
    {
        return $this->callUnary('ListFavoriteStamps', $request, ListFavoriteStampsRequest::class, ListFavoriteStampsResponse::class, $headers);
    }

    /**
     * @param FavoriteStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function favoriteStamp(FavoriteStampRequest|array $request, array $headers = []): FavoriteStampResponse
    {
        return $this->callUnary('FavoriteStamp', $request, FavoriteStampRequest::class, FavoriteStampResponse::class, $headers);
    }

    /**
     * @param UnfavoriteStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unfavoriteStamp(UnfavoriteStampRequest|array $request, array $headers = []): UnfavoriteStampResponse
    {
        return $this->callUnary('UnfavoriteStamp', $request, UnfavoriteStampRequest::class, UnfavoriteStampResponse::class, $headers);
    }

    /**
     * @param ListRecentStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRecentStamps(ListRecentStampsRequest|array $request, array $headers = []): ListRecentStampsResponse
    {
        return $this->callUnary('ListRecentStamps', $request, ListRecentStampsRequest::class, ListRecentStampsResponse::class, $headers);
    }

    /**
     * @param ClearRecentStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearRecentStamps(ClearRecentStampsRequest|array $request, array $headers = []): ClearRecentStampsResponse
    {
        return $this->callUnary('ClearRecentStamps', $request, ClearRecentStampsRequest::class, ClearRecentStampsResponse::class, $headers);
    }

    /**
     * @param SaveStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function saveStamp(SaveStampRequest|array $request, array $headers = []): SaveStampResponse
    {
        return $this->callUnary('SaveStamp', $request, SaveStampRequest::class, SaveStampResponse::class, $headers);
    }

    /**
     * @param CutOutSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cutOutSubject(CutOutSubjectRequest|array $request, array $headers = []): CutOutSubjectResponse
    {
        return $this->callUnary('CutOutSubject', $request, CutOutSubjectRequest::class, CutOutSubjectResponse::class, $headers);
    }

    /**
     * @param CreatePersonalStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPersonalStamp(CreatePersonalStampRequest|array $request, array $headers = []): CreatePersonalStampResponse
    {
        return $this->callUnary('CreatePersonalStamp', $request, CreatePersonalStampRequest::class, CreatePersonalStampResponse::class, $headers);
    }

    /**
     * @param ListPersonalStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPersonalStamps(ListPersonalStampsRequest|array $request, array $headers = []): ListPersonalStampsResponse
    {
        return $this->callUnary('ListPersonalStamps', $request, ListPersonalStampsRequest::class, ListPersonalStampsResponse::class, $headers);
    }

    /**
     * @param UpdatePersonalStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePersonalStamp(UpdatePersonalStampRequest|array $request, array $headers = []): UpdatePersonalStampResponse
    {
        return $this->callUnary('UpdatePersonalStamp', $request, UpdatePersonalStampRequest::class, UpdatePersonalStampResponse::class, $headers);
    }

    /**
     * @param DeletePersonalStampRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePersonalStamp(DeletePersonalStampRequest|array $request, array $headers = []): DeletePersonalStampResponse
    {
        return $this->callUnary('DeletePersonalStamp', $request, DeletePersonalStampRequest::class, DeletePersonalStampResponse::class, $headers);
    }

    /**
     * @param ReorderPersonalStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderPersonalStamps(ReorderPersonalStampsRequest|array $request, array $headers = []): ReorderPersonalStampsResponse
    {
        return $this->callUnary('ReorderPersonalStamps', $request, ReorderPersonalStampsRequest::class, ReorderPersonalStampsResponse::class, $headers);
    }

    /**
     * @param SearchLibraryStampsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchLibraryStamps(SearchLibraryStampsRequest|array $request, array $headers = []): SearchLibraryStampsResponse
    {
        return $this->callUnary('SearchLibraryStamps', $request, SearchLibraryStampsRequest::class, SearchLibraryStampsResponse::class, $headers);
    }

    /**
     * @param ListUsageLogRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUsageLog(ListUsageLogRequest|array $request, array $headers = []): ListUsageLogResponse
    {
        return $this->callUnary('ListUsageLog', $request, ListUsageLogRequest::class, ListUsageLogResponse::class, $headers);
    }
}
