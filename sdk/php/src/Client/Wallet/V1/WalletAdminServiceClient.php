<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Wallet\V1\AdjustBalanceRequest;
use Tokuly\Sdk\Generated\Wallet\V1\AdjustBalanceResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ApprovePayoutRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ApprovePayoutResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetPayoutRequestRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetPayoutRequestResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetUserWalletRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetUserWalletResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListAdjustmentsRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListAdjustmentsResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListAllCoinPackagesRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListAllCoinPackagesResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListPayoutQueueRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListPayoutQueueResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListUserLedgerEntriesRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListUserLedgerEntriesResponse;
use Tokuly\Sdk\Generated\Wallet\V1\MarkPayoutPaidRequest;
use Tokuly\Sdk\Generated\Wallet\V1\MarkPayoutPaidResponse;
use Tokuly\Sdk\Generated\Wallet\V1\RejectPayoutRequest;
use Tokuly\Sdk\Generated\Wallet\V1\RejectPayoutResponse;
use Tokuly\Sdk\Generated\Wallet\V1\SaveCoinPackageRequest;
use Tokuly\Sdk\Generated\Wallet\V1\SaveCoinPackageResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.wallet.v1.WalletAdminService`.
 */
final class WalletAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.wallet.v1.WalletAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListPayoutQueue' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/ListPayoutQueue', 'request' => ListPayoutQueueRequest::class, 'response' => ListPayoutQueueResponse::class],
        'GetPayoutRequest' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/GetPayoutRequest', 'request' => GetPayoutRequestRequest::class, 'response' => GetPayoutRequestResponse::class],
        'ApprovePayout' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/ApprovePayout', 'request' => ApprovePayoutRequest::class, 'response' => ApprovePayoutResponse::class],
        'RejectPayout' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/RejectPayout', 'request' => RejectPayoutRequest::class, 'response' => RejectPayoutResponse::class],
        'MarkPayoutPaid' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/MarkPayoutPaid', 'request' => MarkPayoutPaidRequest::class, 'response' => MarkPayoutPaidResponse::class],
        'GetUserWallet' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/GetUserWallet', 'request' => GetUserWalletRequest::class, 'response' => GetUserWalletResponse::class],
        'ListUserLedgerEntries' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/ListUserLedgerEntries', 'request' => ListUserLedgerEntriesRequest::class, 'response' => ListUserLedgerEntriesResponse::class],
        'AdjustBalance' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/AdjustBalance', 'request' => AdjustBalanceRequest::class, 'response' => AdjustBalanceResponse::class],
        'ListAdjustments' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/ListAdjustments', 'request' => ListAdjustmentsRequest::class, 'response' => ListAdjustmentsResponse::class],
        'ListAllCoinPackages' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/ListAllCoinPackages', 'request' => ListAllCoinPackagesRequest::class, 'response' => ListAllCoinPackagesResponse::class],
        'SaveCoinPackage' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletAdminService/SaveCoinPackage', 'request' => SaveCoinPackageRequest::class, 'response' => SaveCoinPackageResponse::class],
    ];

    /**
     * @param ListPayoutQueueRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPayoutQueue(ListPayoutQueueRequest|array $request, array $headers = []): ListPayoutQueueResponse
    {
        return $this->callUnary('ListPayoutQueue', $request, ListPayoutQueueRequest::class, ListPayoutQueueResponse::class, $headers);
    }

    /**
     * @param GetPayoutRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPayoutRequest(GetPayoutRequestRequest|array $request, array $headers = []): GetPayoutRequestResponse
    {
        return $this->callUnary('GetPayoutRequest', $request, GetPayoutRequestRequest::class, GetPayoutRequestResponse::class, $headers);
    }

    /**
     * @param ApprovePayoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approvePayout(ApprovePayoutRequest|array $request, array $headers = []): ApprovePayoutResponse
    {
        return $this->callUnary('ApprovePayout', $request, ApprovePayoutRequest::class, ApprovePayoutResponse::class, $headers);
    }

    /**
     * @param RejectPayoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rejectPayout(RejectPayoutRequest|array $request, array $headers = []): RejectPayoutResponse
    {
        return $this->callUnary('RejectPayout', $request, RejectPayoutRequest::class, RejectPayoutResponse::class, $headers);
    }

    /**
     * @param MarkPayoutPaidRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markPayoutPaid(MarkPayoutPaidRequest|array $request, array $headers = []): MarkPayoutPaidResponse
    {
        return $this->callUnary('MarkPayoutPaid', $request, MarkPayoutPaidRequest::class, MarkPayoutPaidResponse::class, $headers);
    }

    /**
     * @param GetUserWalletRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUserWallet(GetUserWalletRequest|array $request, array $headers = []): GetUserWalletResponse
    {
        return $this->callUnary('GetUserWallet', $request, GetUserWalletRequest::class, GetUserWalletResponse::class, $headers);
    }

    /**
     * @param ListUserLedgerEntriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserLedgerEntries(ListUserLedgerEntriesRequest|array $request, array $headers = []): ListUserLedgerEntriesResponse
    {
        return $this->callUnary('ListUserLedgerEntries', $request, ListUserLedgerEntriesRequest::class, ListUserLedgerEntriesResponse::class, $headers);
    }

    /**
     * @param AdjustBalanceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function adjustBalance(AdjustBalanceRequest|array $request, array $headers = []): AdjustBalanceResponse
    {
        return $this->callUnary('AdjustBalance', $request, AdjustBalanceRequest::class, AdjustBalanceResponse::class, $headers);
    }

    /**
     * @param ListAdjustmentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAdjustments(ListAdjustmentsRequest|array $request, array $headers = []): ListAdjustmentsResponse
    {
        return $this->callUnary('ListAdjustments', $request, ListAdjustmentsRequest::class, ListAdjustmentsResponse::class, $headers);
    }

    /**
     * @param ListAllCoinPackagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAllCoinPackages(ListAllCoinPackagesRequest|array $request, array $headers = []): ListAllCoinPackagesResponse
    {
        return $this->callUnary('ListAllCoinPackages', $request, ListAllCoinPackagesRequest::class, ListAllCoinPackagesResponse::class, $headers);
    }

    /**
     * @param SaveCoinPackageRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function saveCoinPackage(SaveCoinPackageRequest|array $request, array $headers = []): SaveCoinPackageResponse
    {
        return $this->callUnary('SaveCoinPackage', $request, SaveCoinPackageRequest::class, SaveCoinPackageResponse::class, $headers);
    }
}
