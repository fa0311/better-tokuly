<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\CreateAntennaRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateAntennaResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteAntennaRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteAntennaResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetAntennaRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetAntennaResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetAntennaTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetAntennaTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListAntennasRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListAntennasResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateAntennaRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateAntennaResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.AntennaService`.
 */
final class AntennaServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.AntennaService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateAntenna' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/CreateAntenna', 'request' => CreateAntennaRequest::class, 'response' => CreateAntennaResponse::class],
        'UpdateAntenna' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/UpdateAntenna', 'request' => UpdateAntennaRequest::class, 'response' => UpdateAntennaResponse::class],
        'DeleteAntenna' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/DeleteAntenna', 'request' => DeleteAntennaRequest::class, 'response' => DeleteAntennaResponse::class],
        'GetAntenna' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/GetAntenna', 'request' => GetAntennaRequest::class, 'response' => GetAntennaResponse::class],
        'ListAntennas' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/ListAntennas', 'request' => ListAntennasRequest::class, 'response' => ListAntennasResponse::class],
        'GetAntennaTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.AntennaService/GetAntennaTimeline', 'request' => GetAntennaTimelineRequest::class, 'response' => GetAntennaTimelineResponse::class],
    ];

    /**
     * @param CreateAntennaRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createAntenna(CreateAntennaRequest|array $request, array $headers = []): CreateAntennaResponse
    {
        return $this->callUnary('CreateAntenna', $request, CreateAntennaRequest::class, CreateAntennaResponse::class, $headers);
    }

    /**
     * @param UpdateAntennaRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAntenna(UpdateAntennaRequest|array $request, array $headers = []): UpdateAntennaResponse
    {
        return $this->callUnary('UpdateAntenna', $request, UpdateAntennaRequest::class, UpdateAntennaResponse::class, $headers);
    }

    /**
     * @param DeleteAntennaRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteAntenna(DeleteAntennaRequest|array $request, array $headers = []): DeleteAntennaResponse
    {
        return $this->callUnary('DeleteAntenna', $request, DeleteAntennaRequest::class, DeleteAntennaResponse::class, $headers);
    }

    /**
     * @param GetAntennaRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAntenna(GetAntennaRequest|array $request, array $headers = []): GetAntennaResponse
    {
        return $this->callUnary('GetAntenna', $request, GetAntennaRequest::class, GetAntennaResponse::class, $headers);
    }

    /**
     * @param ListAntennasRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAntennas(ListAntennasRequest|array $request, array $headers = []): ListAntennasResponse
    {
        return $this->callUnary('ListAntennas', $request, ListAntennasRequest::class, ListAntennasResponse::class, $headers);
    }

    /**
     * @param GetAntennaTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getAntennaTimeline(GetAntennaTimelineRequest|array $request, array $headers = []): GetAntennaTimelineResponse
    {
        return $this->callUnary('GetAntennaTimeline', $request, GetAntennaTimelineRequest::class, GetAntennaTimelineResponse::class, $headers);
    }
}
