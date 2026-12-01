<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\DeleteDraftRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteDraftResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetDraftRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetDraftResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListDraftsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListDraftsResponse;
use Tokuly\Sdk\Generated\Notes\V1\PublishDraftRequest;
use Tokuly\Sdk\Generated\Notes\V1\PublishDraftResponse;
use Tokuly\Sdk\Generated\Notes\V1\SaveDraftRequest;
use Tokuly\Sdk\Generated\Notes\V1\SaveDraftResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.NoteDraftService`.
 */
final class NoteDraftServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.NoteDraftService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SaveDraft' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteDraftService/SaveDraft', 'request' => SaveDraftRequest::class, 'response' => SaveDraftResponse::class],
        'GetDraft' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteDraftService/GetDraft', 'request' => GetDraftRequest::class, 'response' => GetDraftResponse::class],
        'ListDrafts' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteDraftService/ListDrafts', 'request' => ListDraftsRequest::class, 'response' => ListDraftsResponse::class],
        'DeleteDraft' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteDraftService/DeleteDraft', 'request' => DeleteDraftRequest::class, 'response' => DeleteDraftResponse::class],
        'PublishDraft' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteDraftService/PublishDraft', 'request' => PublishDraftRequest::class, 'response' => PublishDraftResponse::class],
    ];

    /**
     * @param SaveDraftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function saveDraft(SaveDraftRequest|array $request, array $headers = []): SaveDraftResponse
    {
        return $this->callUnary('SaveDraft', $request, SaveDraftRequest::class, SaveDraftResponse::class, $headers);
    }

    /**
     * @param GetDraftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDraft(GetDraftRequest|array $request, array $headers = []): GetDraftResponse
    {
        return $this->callUnary('GetDraft', $request, GetDraftRequest::class, GetDraftResponse::class, $headers);
    }

    /**
     * @param ListDraftsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDrafts(ListDraftsRequest|array $request, array $headers = []): ListDraftsResponse
    {
        return $this->callUnary('ListDrafts', $request, ListDraftsRequest::class, ListDraftsResponse::class, $headers);
    }

    /**
     * @param DeleteDraftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteDraft(DeleteDraftRequest|array $request, array $headers = []): DeleteDraftResponse
    {
        return $this->callUnary('DeleteDraft', $request, DeleteDraftRequest::class, DeleteDraftResponse::class, $headers);
    }

    /**
     * @param PublishDraftRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function publishDraft(PublishDraftRequest|array $request, array $headers = []): PublishDraftResponse
    {
        return $this->callUnary('PublishDraft', $request, PublishDraftRequest::class, PublishDraftResponse::class, $headers);
    }
}
