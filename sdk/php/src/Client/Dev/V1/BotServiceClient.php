<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\AcceptBotTransferRequest;
use Tokuly\Sdk\Generated\Dev\V1\AcceptBotTransferResponse;
use Tokuly\Sdk\Generated\Dev\V1\CancelBotTransferRequest;
use Tokuly\Sdk\Generated\Dev\V1\CancelBotTransferResponse;
use Tokuly\Sdk\Generated\Dev\V1\CreateBotRequest;
use Tokuly\Sdk\Generated\Dev\V1\CreateBotResponse;
use Tokuly\Sdk\Generated\Dev\V1\CreateBotTokenRequest;
use Tokuly\Sdk\Generated\Dev\V1\CreateBotTokenResponse;
use Tokuly\Sdk\Generated\Dev\V1\DeleteBotRequest;
use Tokuly\Sdk\Generated\Dev\V1\DeleteBotResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetBotRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetBotResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListBotTokensRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListBotTokensResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListBotTransfersRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListBotTransfersResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListBotsRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListBotsResponse;
use Tokuly\Sdk\Generated\Dev\V1\OfferBotTransferRequest;
use Tokuly\Sdk\Generated\Dev\V1\OfferBotTransferResponse;
use Tokuly\Sdk\Generated\Dev\V1\RevokeBotTokenRequest;
use Tokuly\Sdk\Generated\Dev\V1\RevokeBotTokenResponse;
use Tokuly\Sdk\Generated\Dev\V1\SetBotDisabledRequest;
use Tokuly\Sdk\Generated\Dev\V1\SetBotDisabledResponse;
use Tokuly\Sdk\Generated\Dev\V1\UpdateBotRequest;
use Tokuly\Sdk\Generated\Dev\V1\UpdateBotResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.BotService`.
 */
final class BotServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.BotService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateBot' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/CreateBot', 'request' => CreateBotRequest::class, 'response' => CreateBotResponse::class],
        'GetBot' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/GetBot', 'request' => GetBotRequest::class, 'response' => GetBotResponse::class],
        'ListBots' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/ListBots', 'request' => ListBotsRequest::class, 'response' => ListBotsResponse::class],
        'UpdateBot' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/UpdateBot', 'request' => UpdateBotRequest::class, 'response' => UpdateBotResponse::class],
        'SetBotDisabled' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/SetBotDisabled', 'request' => SetBotDisabledRequest::class, 'response' => SetBotDisabledResponse::class],
        'DeleteBot' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/DeleteBot', 'request' => DeleteBotRequest::class, 'response' => DeleteBotResponse::class],
        'CreateBotToken' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/CreateBotToken', 'request' => CreateBotTokenRequest::class, 'response' => CreateBotTokenResponse::class],
        'ListBotTokens' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/ListBotTokens', 'request' => ListBotTokensRequest::class, 'response' => ListBotTokensResponse::class],
        'RevokeBotToken' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/RevokeBotToken', 'request' => RevokeBotTokenRequest::class, 'response' => RevokeBotTokenResponse::class],
        'OfferBotTransfer' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/OfferBotTransfer', 'request' => OfferBotTransferRequest::class, 'response' => OfferBotTransferResponse::class],
        'ListBotTransfers' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/ListBotTransfers', 'request' => ListBotTransfersRequest::class, 'response' => ListBotTransfersResponse::class],
        'AcceptBotTransfer' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/AcceptBotTransfer', 'request' => AcceptBotTransferRequest::class, 'response' => AcceptBotTransferResponse::class],
        'CancelBotTransfer' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.BotService/CancelBotTransfer', 'request' => CancelBotTransferRequest::class, 'response' => CancelBotTransferResponse::class],
    ];

    /**
     * @param CreateBotRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createBot(CreateBotRequest|array $request, array $headers = []): CreateBotResponse
    {
        return $this->callUnary('CreateBot', $request, CreateBotRequest::class, CreateBotResponse::class, $headers);
    }

    /**
     * @param GetBotRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getBot(GetBotRequest|array $request, array $headers = []): GetBotResponse
    {
        return $this->callUnary('GetBot', $request, GetBotRequest::class, GetBotResponse::class, $headers);
    }

    /**
     * @param ListBotsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBots(ListBotsRequest|array $request, array $headers = []): ListBotsResponse
    {
        return $this->callUnary('ListBots', $request, ListBotsRequest::class, ListBotsResponse::class, $headers);
    }

    /**
     * @param UpdateBotRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateBot(UpdateBotRequest|array $request, array $headers = []): UpdateBotResponse
    {
        return $this->callUnary('UpdateBot', $request, UpdateBotRequest::class, UpdateBotResponse::class, $headers);
    }

    /**
     * @param SetBotDisabledRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setBotDisabled(SetBotDisabledRequest|array $request, array $headers = []): SetBotDisabledResponse
    {
        return $this->callUnary('SetBotDisabled', $request, SetBotDisabledRequest::class, SetBotDisabledResponse::class, $headers);
    }

    /**
     * @param DeleteBotRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteBot(DeleteBotRequest|array $request, array $headers = []): DeleteBotResponse
    {
        return $this->callUnary('DeleteBot', $request, DeleteBotRequest::class, DeleteBotResponse::class, $headers);
    }

    /**
     * @param CreateBotTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createBotToken(CreateBotTokenRequest|array $request, array $headers = []): CreateBotTokenResponse
    {
        return $this->callUnary('CreateBotToken', $request, CreateBotTokenRequest::class, CreateBotTokenResponse::class, $headers);
    }

    /**
     * @param ListBotTokensRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBotTokens(ListBotTokensRequest|array $request, array $headers = []): ListBotTokensResponse
    {
        return $this->callUnary('ListBotTokens', $request, ListBotTokensRequest::class, ListBotTokensResponse::class, $headers);
    }

    /**
     * @param RevokeBotTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeBotToken(RevokeBotTokenRequest|array $request, array $headers = []): RevokeBotTokenResponse
    {
        return $this->callUnary('RevokeBotToken', $request, RevokeBotTokenRequest::class, RevokeBotTokenResponse::class, $headers);
    }

    /**
     * @param OfferBotTransferRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function offerBotTransfer(OfferBotTransferRequest|array $request, array $headers = []): OfferBotTransferResponse
    {
        return $this->callUnary('OfferBotTransfer', $request, OfferBotTransferRequest::class, OfferBotTransferResponse::class, $headers);
    }

    /**
     * @param ListBotTransfersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBotTransfers(ListBotTransfersRequest|array $request, array $headers = []): ListBotTransfersResponse
    {
        return $this->callUnary('ListBotTransfers', $request, ListBotTransfersRequest::class, ListBotTransfersResponse::class, $headers);
    }

    /**
     * @param AcceptBotTransferRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function acceptBotTransfer(AcceptBotTransferRequest|array $request, array $headers = []): AcceptBotTransferResponse
    {
        return $this->callUnary('AcceptBotTransfer', $request, AcceptBotTransferRequest::class, AcceptBotTransferResponse::class, $headers);
    }

    /**
     * @param CancelBotTransferRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelBotTransfer(CancelBotTransferRequest|array $request, array $headers = []): CancelBotTransferResponse
    {
        return $this->callUnary('CancelBotTransfer', $request, CancelBotTransferRequest::class, CancelBotTransferResponse::class, $headers);
    }
}
