<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\DeclineCallRequest;
use Tokuly\Sdk\Generated\Chat\V1\DeclineCallResponse;
use Tokuly\Sdk\Generated\Chat\V1\GetCallRequest;
use Tokuly\Sdk\Generated\Chat\V1\GetCallResponse;
use Tokuly\Sdk\Generated\Chat\V1\JoinCallRequest;
use Tokuly\Sdk\Generated\Chat\V1\JoinCallResponse;
use Tokuly\Sdk\Generated\Chat\V1\LeaveCallRequest;
use Tokuly\Sdk\Generated\Chat\V1\LeaveCallResponse;
use Tokuly\Sdk\Generated\Chat\V1\ListCallsRequest;
use Tokuly\Sdk\Generated\Chat\V1\ListCallsResponse;
use Tokuly\Sdk\Generated\Chat\V1\StartCallRequest;
use Tokuly\Sdk\Generated\Chat\V1\StartCallResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.CallService`.
 */
final class CallServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.CallService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'StartCall' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/StartCall', 'request' => StartCallRequest::class, 'response' => StartCallResponse::class],
        'JoinCall' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/JoinCall', 'request' => JoinCallRequest::class, 'response' => JoinCallResponse::class],
        'DeclineCall' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/DeclineCall', 'request' => DeclineCallRequest::class, 'response' => DeclineCallResponse::class],
        'LeaveCall' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/LeaveCall', 'request' => LeaveCallRequest::class, 'response' => LeaveCallResponse::class],
        'GetCall' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/GetCall', 'request' => GetCallRequest::class, 'response' => GetCallResponse::class],
        'ListCalls' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.CallService/ListCalls', 'request' => ListCallsRequest::class, 'response' => ListCallsResponse::class],
    ];

    /**
     * @param StartCallRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startCall(StartCallRequest|array $request, array $headers = []): StartCallResponse
    {
        return $this->callUnary('StartCall', $request, StartCallRequest::class, StartCallResponse::class, $headers);
    }

    /**
     * @param JoinCallRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinCall(JoinCallRequest|array $request, array $headers = []): JoinCallResponse
    {
        return $this->callUnary('JoinCall', $request, JoinCallRequest::class, JoinCallResponse::class, $headers);
    }

    /**
     * @param DeclineCallRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function declineCall(DeclineCallRequest|array $request, array $headers = []): DeclineCallResponse
    {
        return $this->callUnary('DeclineCall', $request, DeclineCallRequest::class, DeclineCallResponse::class, $headers);
    }

    /**
     * @param LeaveCallRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveCall(LeaveCallRequest|array $request, array $headers = []): LeaveCallResponse
    {
        return $this->callUnary('LeaveCall', $request, LeaveCallRequest::class, LeaveCallResponse::class, $headers);
    }

    /**
     * @param GetCallRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCall(GetCallRequest|array $request, array $headers = []): GetCallResponse
    {
        return $this->callUnary('GetCall', $request, GetCallRequest::class, GetCallResponse::class, $headers);
    }

    /**
     * @param ListCallsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCalls(ListCallsRequest|array $request, array $headers = []): ListCallsResponse
    {
        return $this->callUnary('ListCalls', $request, ListCallsRequest::class, ListCallsResponse::class, $headers);
    }
}
