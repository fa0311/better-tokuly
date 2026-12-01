<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Wallet\V1\CancelPurchaseRequest;
use Tokuly\Sdk\Generated\Wallet\V1\CancelPurchaseResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ClaimDailyBonusRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ClaimDailyBonusResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ConfirmPurchaseRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ConfirmPurchaseResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetBalanceRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetBalanceResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetDailyBonusRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetDailyBonusResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetPurchaseRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetPurchaseResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetSpendingLimitRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetSpendingLimitResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListCoinPackagesRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListCoinPackagesResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListLedgerEntriesRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListLedgerEntriesResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListPurchasesRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListPurchasesResponse;
use Tokuly\Sdk\Generated\Wallet\V1\SetSpendingLimitRequest;
use Tokuly\Sdk\Generated\Wallet\V1\SetSpendingLimitResponse;
use Tokuly\Sdk\Generated\Wallet\V1\StartPurchaseRequest;
use Tokuly\Sdk\Generated\Wallet\V1\StartPurchaseResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.wallet.v1.WalletService`.
 */
final class WalletServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.wallet.v1.WalletService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetBalance' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/GetBalance', 'request' => GetBalanceRequest::class, 'response' => GetBalanceResponse::class],
        'ListLedgerEntries' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/ListLedgerEntries', 'request' => ListLedgerEntriesRequest::class, 'response' => ListLedgerEntriesResponse::class],
        'ListCoinPackages' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/ListCoinPackages', 'request' => ListCoinPackagesRequest::class, 'response' => ListCoinPackagesResponse::class],
        'StartPurchase' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/StartPurchase', 'request' => StartPurchaseRequest::class, 'response' => StartPurchaseResponse::class],
        'ConfirmPurchase' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/ConfirmPurchase', 'request' => ConfirmPurchaseRequest::class, 'response' => ConfirmPurchaseResponse::class],
        'CancelPurchase' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/CancelPurchase', 'request' => CancelPurchaseRequest::class, 'response' => CancelPurchaseResponse::class],
        'GetPurchase' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/GetPurchase', 'request' => GetPurchaseRequest::class, 'response' => GetPurchaseResponse::class],
        'ListPurchases' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/ListPurchases', 'request' => ListPurchasesRequest::class, 'response' => ListPurchasesResponse::class],
        'GetDailyBonus' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/GetDailyBonus', 'request' => GetDailyBonusRequest::class, 'response' => GetDailyBonusResponse::class],
        'ClaimDailyBonus' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/ClaimDailyBonus', 'request' => ClaimDailyBonusRequest::class, 'response' => ClaimDailyBonusResponse::class],
        'GetSpendingLimit' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/GetSpendingLimit', 'request' => GetSpendingLimitRequest::class, 'response' => GetSpendingLimitResponse::class],
        'SetSpendingLimit' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.WalletService/SetSpendingLimit', 'request' => SetSpendingLimitRequest::class, 'response' => SetSpendingLimitResponse::class],
    ];

    /**
     * @param GetBalanceRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getBalance(GetBalanceRequest|array $request, array $headers = []): GetBalanceResponse
    {
        return $this->callUnary('GetBalance', $request, GetBalanceRequest::class, GetBalanceResponse::class, $headers);
    }

    /**
     * @param ListLedgerEntriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLedgerEntries(ListLedgerEntriesRequest|array $request, array $headers = []): ListLedgerEntriesResponse
    {
        return $this->callUnary('ListLedgerEntries', $request, ListLedgerEntriesRequest::class, ListLedgerEntriesResponse::class, $headers);
    }

    /**
     * @param ListCoinPackagesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCoinPackages(ListCoinPackagesRequest|array $request, array $headers = []): ListCoinPackagesResponse
    {
        return $this->callUnary('ListCoinPackages', $request, ListCoinPackagesRequest::class, ListCoinPackagesResponse::class, $headers);
    }

    /**
     * @param StartPurchaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startPurchase(StartPurchaseRequest|array $request, array $headers = []): StartPurchaseResponse
    {
        return $this->callUnary('StartPurchase', $request, StartPurchaseRequest::class, StartPurchaseResponse::class, $headers);
    }

    /**
     * @param ConfirmPurchaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function confirmPurchase(ConfirmPurchaseRequest|array $request, array $headers = []): ConfirmPurchaseResponse
    {
        return $this->callUnary('ConfirmPurchase', $request, ConfirmPurchaseRequest::class, ConfirmPurchaseResponse::class, $headers);
    }

    /**
     * @param CancelPurchaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelPurchase(CancelPurchaseRequest|array $request, array $headers = []): CancelPurchaseResponse
    {
        return $this->callUnary('CancelPurchase', $request, CancelPurchaseRequest::class, CancelPurchaseResponse::class, $headers);
    }

    /**
     * @param GetPurchaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPurchase(GetPurchaseRequest|array $request, array $headers = []): GetPurchaseResponse
    {
        return $this->callUnary('GetPurchase', $request, GetPurchaseRequest::class, GetPurchaseResponse::class, $headers);
    }

    /**
     * @param ListPurchasesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPurchases(ListPurchasesRequest|array $request, array $headers = []): ListPurchasesResponse
    {
        return $this->callUnary('ListPurchases', $request, ListPurchasesRequest::class, ListPurchasesResponse::class, $headers);
    }

    /**
     * @param GetDailyBonusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDailyBonus(GetDailyBonusRequest|array $request, array $headers = []): GetDailyBonusResponse
    {
        return $this->callUnary('GetDailyBonus', $request, GetDailyBonusRequest::class, GetDailyBonusResponse::class, $headers);
    }

    /**
     * @param ClaimDailyBonusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function claimDailyBonus(ClaimDailyBonusRequest|array $request, array $headers = []): ClaimDailyBonusResponse
    {
        return $this->callUnary('ClaimDailyBonus', $request, ClaimDailyBonusRequest::class, ClaimDailyBonusResponse::class, $headers);
    }

    /**
     * @param GetSpendingLimitRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSpendingLimit(GetSpendingLimitRequest|array $request, array $headers = []): GetSpendingLimitResponse
    {
        return $this->callUnary('GetSpendingLimit', $request, GetSpendingLimitRequest::class, GetSpendingLimitResponse::class, $headers);
    }

    /**
     * @param SetSpendingLimitRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setSpendingLimit(SetSpendingLimitRequest|array $request, array $headers = []): SetSpendingLimitResponse
    {
        return $this->callUnary('SetSpendingLimit', $request, SetSpendingLimitRequest::class, SetSpendingLimitResponse::class, $headers);
    }
}
