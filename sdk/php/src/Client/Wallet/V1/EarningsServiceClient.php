<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Wallet\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Wallet\V1\CancelPayoutRequestRequest;
use Tokuly\Sdk\Generated\Wallet\V1\CancelPayoutRequestResponse;
use Tokuly\Sdk\Generated\Wallet\V1\GetEarningsSummaryRequest;
use Tokuly\Sdk\Generated\Wallet\V1\GetEarningsSummaryResponse;
use Tokuly\Sdk\Generated\Wallet\V1\ListPayoutRequestsRequest;
use Tokuly\Sdk\Generated\Wallet\V1\ListPayoutRequestsResponse;
use Tokuly\Sdk\Generated\Wallet\V1\RequestPayoutRequest;
use Tokuly\Sdk\Generated\Wallet\V1\RequestPayoutResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.wallet.v1.EarningsService`.
 */
final class EarningsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.wallet.v1.EarningsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetEarningsSummary' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.EarningsService/GetEarningsSummary', 'request' => GetEarningsSummaryRequest::class, 'response' => GetEarningsSummaryResponse::class],
        'RequestPayout' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.EarningsService/RequestPayout', 'request' => RequestPayoutRequest::class, 'response' => RequestPayoutResponse::class],
        'CancelPayoutRequest' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.EarningsService/CancelPayoutRequest', 'request' => CancelPayoutRequestRequest::class, 'response' => CancelPayoutRequestResponse::class],
        'ListPayoutRequests' => ['kind' => 'unary', 'path' => '/tokuly.wallet.v1.EarningsService/ListPayoutRequests', 'request' => ListPayoutRequestsRequest::class, 'response' => ListPayoutRequestsResponse::class],
    ];

    /**
     * @param GetEarningsSummaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getEarningsSummary(GetEarningsSummaryRequest|array $request, array $headers = []): GetEarningsSummaryResponse
    {
        return $this->callUnary('GetEarningsSummary', $request, GetEarningsSummaryRequest::class, GetEarningsSummaryResponse::class, $headers);
    }

    /**
     * @param RequestPayoutRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestPayout(RequestPayoutRequest|array $request, array $headers = []): RequestPayoutResponse
    {
        return $this->callUnary('RequestPayout', $request, RequestPayoutRequest::class, RequestPayoutResponse::class, $headers);
    }

    /**
     * @param CancelPayoutRequestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelPayoutRequest(CancelPayoutRequestRequest|array $request, array $headers = []): CancelPayoutRequestResponse
    {
        return $this->callUnary('CancelPayoutRequest', $request, CancelPayoutRequestRequest::class, CancelPayoutRequestResponse::class, $headers);
    }

    /**
     * @param ListPayoutRequestsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPayoutRequests(ListPayoutRequestsRequest|array $request, array $headers = []): ListPayoutRequestsResponse
    {
        return $this->callUnary('ListPayoutRequests', $request, ListPayoutRequestsRequest::class, ListPayoutRequestsResponse::class, $headers);
    }
}
