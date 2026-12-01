<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\CreateCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\CreateCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\DeleteCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\DeleteCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\GetCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\GetCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListCommentsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListCommentsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyCommentsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyCommentsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListRepliesRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListRepliesResponse;
use Tokuly\Sdk\Generated\Engagement\V1\PinCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\PinCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\SetCommentHeartRequest;
use Tokuly\Sdk\Generated\Engagement\V1\SetCommentHeartResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UnpinCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UnpinCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateCommentResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.CommentService`.
 */
final class CommentServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.CommentService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListComments' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/ListComments', 'request' => ListCommentsRequest::class, 'response' => ListCommentsResponse::class],
        'ListReplies' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/ListReplies', 'request' => ListRepliesRequest::class, 'response' => ListRepliesResponse::class],
        'GetComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/GetComment', 'request' => GetCommentRequest::class, 'response' => GetCommentResponse::class],
        'CreateComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/CreateComment', 'request' => CreateCommentRequest::class, 'response' => CreateCommentResponse::class],
        'UpdateComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/UpdateComment', 'request' => UpdateCommentRequest::class, 'response' => UpdateCommentResponse::class],
        'DeleteComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/DeleteComment', 'request' => DeleteCommentRequest::class, 'response' => DeleteCommentResponse::class],
        'PinComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/PinComment', 'request' => PinCommentRequest::class, 'response' => PinCommentResponse::class],
        'UnpinComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/UnpinComment', 'request' => UnpinCommentRequest::class, 'response' => UnpinCommentResponse::class],
        'SetCommentHeart' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/SetCommentHeart', 'request' => SetCommentHeartRequest::class, 'response' => SetCommentHeartResponse::class],
        'ListMyComments' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentService/ListMyComments', 'request' => ListMyCommentsRequest::class, 'response' => ListMyCommentsResponse::class],
    ];

    /**
     * @param ListCommentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listComments(ListCommentsRequest|array $request, array $headers = []): ListCommentsResponse
    {
        return $this->callUnary('ListComments', $request, ListCommentsRequest::class, ListCommentsResponse::class, $headers);
    }

    /**
     * @param ListRepliesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReplies(ListRepliesRequest|array $request, array $headers = []): ListRepliesResponse
    {
        return $this->callUnary('ListReplies', $request, ListRepliesRequest::class, ListRepliesResponse::class, $headers);
    }

    /**
     * @param GetCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getComment(GetCommentRequest|array $request, array $headers = []): GetCommentResponse
    {
        return $this->callUnary('GetComment', $request, GetCommentRequest::class, GetCommentResponse::class, $headers);
    }

    /**
     * @param CreateCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createComment(CreateCommentRequest|array $request, array $headers = []): CreateCommentResponse
    {
        return $this->callUnary('CreateComment', $request, CreateCommentRequest::class, CreateCommentResponse::class, $headers);
    }

    /**
     * @param UpdateCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateComment(UpdateCommentRequest|array $request, array $headers = []): UpdateCommentResponse
    {
        return $this->callUnary('UpdateComment', $request, UpdateCommentRequest::class, UpdateCommentResponse::class, $headers);
    }

    /**
     * @param DeleteCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteComment(DeleteCommentRequest|array $request, array $headers = []): DeleteCommentResponse
    {
        return $this->callUnary('DeleteComment', $request, DeleteCommentRequest::class, DeleteCommentResponse::class, $headers);
    }

    /**
     * @param PinCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinComment(PinCommentRequest|array $request, array $headers = []): PinCommentResponse
    {
        return $this->callUnary('PinComment', $request, PinCommentRequest::class, PinCommentResponse::class, $headers);
    }

    /**
     * @param UnpinCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinComment(UnpinCommentRequest|array $request, array $headers = []): UnpinCommentResponse
    {
        return $this->callUnary('UnpinComment', $request, UnpinCommentRequest::class, UnpinCommentResponse::class, $headers);
    }

    /**
     * @param SetCommentHeartRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setCommentHeart(SetCommentHeartRequest|array $request, array $headers = []): SetCommentHeartResponse
    {
        return $this->callUnary('SetCommentHeart', $request, SetCommentHeartRequest::class, SetCommentHeartResponse::class, $headers);
    }

    /**
     * @param ListMyCommentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyComments(ListMyCommentsRequest|array $request, array $headers = []): ListMyCommentsResponse
    {
        return $this->callUnary('ListMyComments', $request, ListMyCommentsRequest::class, ListMyCommentsResponse::class, $headers);
    }
}
