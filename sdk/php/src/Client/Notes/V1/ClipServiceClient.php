<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\AddNoteToClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\AddNoteToClipResponse;
use Tokuly\Sdk\Generated\Notes\V1\CreateClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateClipResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteClipResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetClipNotesRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetClipNotesResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetClipResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListClipsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListClipsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteClipsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteClipsResponse;
use Tokuly\Sdk\Generated\Notes\V1\RemoveNoteFromClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\RemoveNoteFromClipResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateClipRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateClipResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.ClipService`.
 */
final class ClipServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.ClipService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/CreateClip', 'request' => CreateClipRequest::class, 'response' => CreateClipResponse::class],
        'UpdateClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/UpdateClip', 'request' => UpdateClipRequest::class, 'response' => UpdateClipResponse::class],
        'DeleteClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/DeleteClip', 'request' => DeleteClipRequest::class, 'response' => DeleteClipResponse::class],
        'GetClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/GetClip', 'request' => GetClipRequest::class, 'response' => GetClipResponse::class],
        'ListClips' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/ListClips', 'request' => ListClipsRequest::class, 'response' => ListClipsResponse::class],
        'AddNoteToClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/AddNoteToClip', 'request' => AddNoteToClipRequest::class, 'response' => AddNoteToClipResponse::class],
        'RemoveNoteFromClip' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/RemoveNoteFromClip', 'request' => RemoveNoteFromClipRequest::class, 'response' => RemoveNoteFromClipResponse::class],
        'GetClipNotes' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/GetClipNotes', 'request' => GetClipNotesRequest::class, 'response' => GetClipNotesResponse::class],
        'ListNoteClips' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.ClipService/ListNoteClips', 'request' => ListNoteClipsRequest::class, 'response' => ListNoteClipsResponse::class],
    ];

    /**
     * @param CreateClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createClip(CreateClipRequest|array $request, array $headers = []): CreateClipResponse
    {
        return $this->callUnary('CreateClip', $request, CreateClipRequest::class, CreateClipResponse::class, $headers);
    }

    /**
     * @param UpdateClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateClip(UpdateClipRequest|array $request, array $headers = []): UpdateClipResponse
    {
        return $this->callUnary('UpdateClip', $request, UpdateClipRequest::class, UpdateClipResponse::class, $headers);
    }

    /**
     * @param DeleteClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteClip(DeleteClipRequest|array $request, array $headers = []): DeleteClipResponse
    {
        return $this->callUnary('DeleteClip', $request, DeleteClipRequest::class, DeleteClipResponse::class, $headers);
    }

    /**
     * @param GetClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getClip(GetClipRequest|array $request, array $headers = []): GetClipResponse
    {
        return $this->callUnary('GetClip', $request, GetClipRequest::class, GetClipResponse::class, $headers);
    }

    /**
     * @param ListClipsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listClips(ListClipsRequest|array $request, array $headers = []): ListClipsResponse
    {
        return $this->callUnary('ListClips', $request, ListClipsRequest::class, ListClipsResponse::class, $headers);
    }

    /**
     * @param AddNoteToClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function addNoteToClip(AddNoteToClipRequest|array $request, array $headers = []): AddNoteToClipResponse
    {
        return $this->callUnary('AddNoteToClip', $request, AddNoteToClipRequest::class, AddNoteToClipResponse::class, $headers);
    }

    /**
     * @param RemoveNoteFromClipRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeNoteFromClip(RemoveNoteFromClipRequest|array $request, array $headers = []): RemoveNoteFromClipResponse
    {
        return $this->callUnary('RemoveNoteFromClip', $request, RemoveNoteFromClipRequest::class, RemoveNoteFromClipResponse::class, $headers);
    }

    /**
     * @param GetClipNotesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getClipNotes(GetClipNotesRequest|array $request, array $headers = []): GetClipNotesResponse
    {
        return $this->callUnary('GetClipNotes', $request, GetClipNotesRequest::class, GetClipNotesResponse::class, $headers);
    }

    /**
     * @param ListNoteClipsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNoteClips(ListNoteClipsRequest|array $request, array $headers = []): ListNoteClipsResponse
    {
        return $this->callUnary('ListNoteClips', $request, ListNoteClipsRequest::class, ListNoteClipsResponse::class, $headers);
    }
}
