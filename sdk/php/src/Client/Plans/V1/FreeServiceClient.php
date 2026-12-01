<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Plans\V1\AnswerFreeStatusRequest;
use Tokuly\Sdk\Generated\Plans\V1\AnswerFreeStatusResponse;
use Tokuly\Sdk\Generated\Plans\V1\ClearFreeStatusRequest;
use Tokuly\Sdk\Generated\Plans\V1\ClearFreeStatusResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetFreeStatusRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetFreeStatusResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeAlertsRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeAlertsResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeAnswersRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeAnswersResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeFriendsRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListFreeFriendsResponse;
use Tokuly\Sdk\Generated\Plans\V1\SetFreeAlertRequest;
use Tokuly\Sdk\Generated\Plans\V1\SetFreeAlertResponse;
use Tokuly\Sdk\Generated\Plans\V1\SetFreeStatusRequest;
use Tokuly\Sdk\Generated\Plans\V1\SetFreeStatusResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.plans.v1.FreeService`.
 */
final class FreeServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.plans.v1.FreeService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SetFreeStatus' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/SetFreeStatus', 'request' => SetFreeStatusRequest::class, 'response' => SetFreeStatusResponse::class],
        'ClearFreeStatus' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/ClearFreeStatus', 'request' => ClearFreeStatusRequest::class, 'response' => ClearFreeStatusResponse::class],
        'GetFreeStatus' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/GetFreeStatus', 'request' => GetFreeStatusRequest::class, 'response' => GetFreeStatusResponse::class],
        'ListFreeFriends' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/ListFreeFriends', 'request' => ListFreeFriendsRequest::class, 'response' => ListFreeFriendsResponse::class],
        'AnswerFreeStatus' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/AnswerFreeStatus', 'request' => AnswerFreeStatusRequest::class, 'response' => AnswerFreeStatusResponse::class],
        'ListFreeAnswers' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/ListFreeAnswers', 'request' => ListFreeAnswersRequest::class, 'response' => ListFreeAnswersResponse::class],
        'SetFreeAlert' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/SetFreeAlert', 'request' => SetFreeAlertRequest::class, 'response' => SetFreeAlertResponse::class],
        'ListFreeAlerts' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.FreeService/ListFreeAlerts', 'request' => ListFreeAlertsRequest::class, 'response' => ListFreeAlertsResponse::class],
    ];

    /**
     * @param SetFreeStatusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setFreeStatus(SetFreeStatusRequest|array $request, array $headers = []): SetFreeStatusResponse
    {
        return $this->callUnary('SetFreeStatus', $request, SetFreeStatusRequest::class, SetFreeStatusResponse::class, $headers);
    }

    /**
     * @param ClearFreeStatusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearFreeStatus(ClearFreeStatusRequest|array $request, array $headers = []): ClearFreeStatusResponse
    {
        return $this->callUnary('ClearFreeStatus', $request, ClearFreeStatusRequest::class, ClearFreeStatusResponse::class, $headers);
    }

    /**
     * @param GetFreeStatusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFreeStatus(GetFreeStatusRequest|array $request, array $headers = []): GetFreeStatusResponse
    {
        return $this->callUnary('GetFreeStatus', $request, GetFreeStatusRequest::class, GetFreeStatusResponse::class, $headers);
    }

    /**
     * @param ListFreeFriendsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFreeFriends(ListFreeFriendsRequest|array $request, array $headers = []): ListFreeFriendsResponse
    {
        return $this->callUnary('ListFreeFriends', $request, ListFreeFriendsRequest::class, ListFreeFriendsResponse::class, $headers);
    }

    /**
     * @param AnswerFreeStatusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function answerFreeStatus(AnswerFreeStatusRequest|array $request, array $headers = []): AnswerFreeStatusResponse
    {
        return $this->callUnary('AnswerFreeStatus', $request, AnswerFreeStatusRequest::class, AnswerFreeStatusResponse::class, $headers);
    }

    /**
     * @param ListFreeAnswersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFreeAnswers(ListFreeAnswersRequest|array $request, array $headers = []): ListFreeAnswersResponse
    {
        return $this->callUnary('ListFreeAnswers', $request, ListFreeAnswersRequest::class, ListFreeAnswersResponse::class, $headers);
    }

    /**
     * @param SetFreeAlertRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setFreeAlert(SetFreeAlertRequest|array $request, array $headers = []): SetFreeAlertResponse
    {
        return $this->callUnary('SetFreeAlert', $request, SetFreeAlertRequest::class, SetFreeAlertResponse::class, $headers);
    }

    /**
     * @param ListFreeAlertsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFreeAlerts(ListFreeAlertsRequest|array $request, array $headers = []): ListFreeAlertsResponse
    {
        return $this->callUnary('ListFreeAlerts', $request, ListFreeAlertsRequest::class, ListFreeAlertsResponse::class, $headers);
    }
}
