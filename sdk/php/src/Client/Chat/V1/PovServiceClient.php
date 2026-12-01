<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Chat\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Chat\V1\AnswerPovRequest;
use Tokuly\Sdk\Generated\Chat\V1\AnswerPovResponse;
use Tokuly\Sdk\Generated\Chat\V1\CancelPovRequest;
use Tokuly\Sdk\Generated\Chat\V1\CancelPovResponse;
use Tokuly\Sdk\Generated\Chat\V1\DeclinePovRequest;
use Tokuly\Sdk\Generated\Chat\V1\DeclinePovResponse;
use Tokuly\Sdk\Generated\Chat\V1\RequestPovRequest;
use Tokuly\Sdk\Generated\Chat\V1\RequestPovResponse;
use Tokuly\Sdk\Generated\Chat\V1\SavePovRequest;
use Tokuly\Sdk\Generated\Chat\V1\SavePovResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.chat.v1.PovService`.
 */
final class PovServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.chat.v1.PovService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'RequestPov' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.PovService/RequestPov', 'request' => RequestPovRequest::class, 'response' => RequestPovResponse::class],
        'AnswerPov' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.PovService/AnswerPov', 'request' => AnswerPovRequest::class, 'response' => AnswerPovResponse::class],
        'DeclinePov' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.PovService/DeclinePov', 'request' => DeclinePovRequest::class, 'response' => DeclinePovResponse::class],
        'CancelPov' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.PovService/CancelPov', 'request' => CancelPovRequest::class, 'response' => CancelPovResponse::class],
        'SavePov' => ['kind' => 'unary', 'path' => '/tokuly.chat.v1.PovService/SavePov', 'request' => SavePovRequest::class, 'response' => SavePovResponse::class],
    ];

    /**
     * @param RequestPovRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestPov(RequestPovRequest|array $request, array $headers = []): RequestPovResponse
    {
        return $this->callUnary('RequestPov', $request, RequestPovRequest::class, RequestPovResponse::class, $headers);
    }

    /**
     * @param AnswerPovRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function answerPov(AnswerPovRequest|array $request, array $headers = []): AnswerPovResponse
    {
        return $this->callUnary('AnswerPov', $request, AnswerPovRequest::class, AnswerPovResponse::class, $headers);
    }

    /**
     * @param DeclinePovRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function declinePov(DeclinePovRequest|array $request, array $headers = []): DeclinePovResponse
    {
        return $this->callUnary('DeclinePov', $request, DeclinePovRequest::class, DeclinePovResponse::class, $headers);
    }

    /**
     * @param CancelPovRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelPov(CancelPovRequest|array $request, array $headers = []): CancelPovResponse
    {
        return $this->callUnary('CancelPov', $request, CancelPovRequest::class, CancelPovResponse::class, $headers);
    }

    /**
     * @param SavePovRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function savePov(SavePovRequest|array $request, array $headers = []): SavePovResponse
    {
        return $this->callUnary('SavePov', $request, SavePovRequest::class, SavePovResponse::class, $headers);
    }
}
