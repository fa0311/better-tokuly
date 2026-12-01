<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Social\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Social\V1\AddCircleMembersRequest;
use Tokuly\Sdk\Generated\Social\V1\AddCircleMembersResponse;
use Tokuly\Sdk\Generated\Social\V1\CreateCircleRequest;
use Tokuly\Sdk\Generated\Social\V1\CreateCircleResponse;
use Tokuly\Sdk\Generated\Social\V1\DeleteCircleRequest;
use Tokuly\Sdk\Generated\Social\V1\DeleteCircleResponse;
use Tokuly\Sdk\Generated\Social\V1\GetCircleRequest;
use Tokuly\Sdk\Generated\Social\V1\GetCircleResponse;
use Tokuly\Sdk\Generated\Social\V1\ListCircleCandidatesRequest;
use Tokuly\Sdk\Generated\Social\V1\ListCircleCandidatesResponse;
use Tokuly\Sdk\Generated\Social\V1\ListCircleMembersRequest;
use Tokuly\Sdk\Generated\Social\V1\ListCircleMembersResponse;
use Tokuly\Sdk\Generated\Social\V1\ListCirclesRequest;
use Tokuly\Sdk\Generated\Social\V1\ListCirclesResponse;
use Tokuly\Sdk\Generated\Social\V1\RemoveCircleMembersRequest;
use Tokuly\Sdk\Generated\Social\V1\RemoveCircleMembersResponse;
use Tokuly\Sdk\Generated\Social\V1\ReorderCirclesRequest;
use Tokuly\Sdk\Generated\Social\V1\ReorderCirclesResponse;
use Tokuly\Sdk\Generated\Social\V1\UpdateCircleRequest;
use Tokuly\Sdk\Generated\Social\V1\UpdateCircleResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.social.v1.CircleService`.
 */
final class CircleServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.social.v1.CircleService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListCircles' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/ListCircles', 'request' => ListCirclesRequest::class, 'response' => ListCirclesResponse::class],
        'GetCircle' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/GetCircle', 'request' => GetCircleRequest::class, 'response' => GetCircleResponse::class],
        'CreateCircle' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/CreateCircle', 'request' => CreateCircleRequest::class, 'response' => CreateCircleResponse::class],
        'UpdateCircle' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/UpdateCircle', 'request' => UpdateCircleRequest::class, 'response' => UpdateCircleResponse::class],
        'DeleteCircle' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/DeleteCircle', 'request' => DeleteCircleRequest::class, 'response' => DeleteCircleResponse::class],
        'ReorderCircles' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/ReorderCircles', 'request' => ReorderCirclesRequest::class, 'response' => ReorderCirclesResponse::class],
        'AddCircleMembers' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/AddCircleMembers', 'request' => AddCircleMembersRequest::class, 'response' => AddCircleMembersResponse::class],
        'RemoveCircleMembers' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/RemoveCircleMembers', 'request' => RemoveCircleMembersRequest::class, 'response' => RemoveCircleMembersResponse::class],
        'ListCircleMembers' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/ListCircleMembers', 'request' => ListCircleMembersRequest::class, 'response' => ListCircleMembersResponse::class],
        'ListCircleCandidates' => ['kind' => 'unary', 'path' => '/tokuly.social.v1.CircleService/ListCircleCandidates', 'request' => ListCircleCandidatesRequest::class, 'response' => ListCircleCandidatesResponse::class],
    ];

    /**
     * @param ListCirclesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCircles(ListCirclesRequest|array $request, array $headers = []): ListCirclesResponse
    {
        return $this->callUnary('ListCircles', $request, ListCirclesRequest::class, ListCirclesResponse::class, $headers);
    }

    /**
     * @param GetCircleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCircle(GetCircleRequest|array $request, array $headers = []): GetCircleResponse
    {
        return $this->callUnary('GetCircle', $request, GetCircleRequest::class, GetCircleResponse::class, $headers);
    }

    /**
     * @param CreateCircleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createCircle(CreateCircleRequest|array $request, array $headers = []): CreateCircleResponse
    {
        return $this->callUnary('CreateCircle', $request, CreateCircleRequest::class, CreateCircleResponse::class, $headers);
    }

    /**
     * @param UpdateCircleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateCircle(UpdateCircleRequest|array $request, array $headers = []): UpdateCircleResponse
    {
        return $this->callUnary('UpdateCircle', $request, UpdateCircleRequest::class, UpdateCircleResponse::class, $headers);
    }

    /**
     * @param DeleteCircleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteCircle(DeleteCircleRequest|array $request, array $headers = []): DeleteCircleResponse
    {
        return $this->callUnary('DeleteCircle', $request, DeleteCircleRequest::class, DeleteCircleResponse::class, $headers);
    }

    /**
     * @param ReorderCirclesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderCircles(ReorderCirclesRequest|array $request, array $headers = []): ReorderCirclesResponse
    {
        return $this->callUnary('ReorderCircles', $request, ReorderCirclesRequest::class, ReorderCirclesResponse::class, $headers);
    }

    /**
     * @param AddCircleMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addCircleMembers(AddCircleMembersRequest|array $request, array $headers = []): AddCircleMembersResponse
    {
        return $this->callUnary('AddCircleMembers', $request, AddCircleMembersRequest::class, AddCircleMembersResponse::class, $headers);
    }

    /**
     * @param RemoveCircleMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeCircleMembers(RemoveCircleMembersRequest|array $request, array $headers = []): RemoveCircleMembersResponse
    {
        return $this->callUnary('RemoveCircleMembers', $request, RemoveCircleMembersRequest::class, RemoveCircleMembersResponse::class, $headers);
    }

    /**
     * @param ListCircleMembersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCircleMembers(ListCircleMembersRequest|array $request, array $headers = []): ListCircleMembersResponse
    {
        return $this->callUnary('ListCircleMembers', $request, ListCircleMembersRequest::class, ListCircleMembersResponse::class, $headers);
    }

    /**
     * @param ListCircleCandidatesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCircleCandidates(ListCircleCandidatesRequest|array $request, array $headers = []): ListCircleCandidatesResponse
    {
        return $this->callUnary('ListCircleCandidates', $request, ListCircleCandidatesRequest::class, ListCircleCandidatesResponse::class, $headers);
    }
}
