<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\ApproveCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ApproveCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\BlockCommenterRequest;
use Tokuly\Sdk\Generated\Engagement\V1\BlockCommenterResponse;
use Tokuly\Sdk\Generated\Engagement\V1\GetModerationSettingsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\GetModerationSettingsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\HideCommentRequest;
use Tokuly\Sdk\Generated\Engagement\V1\HideCommentResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListBlockedCommentersRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListBlockedCommentersResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListReceivedCommentsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListReceivedCommentsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UnblockCommenterRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UnblockCommenterResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateModerationSettingsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateModerationSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.CommentModerationService`.
 */
final class CommentModerationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.CommentModerationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListReceivedComments' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/ListReceivedComments', 'request' => ListReceivedCommentsRequest::class, 'response' => ListReceivedCommentsResponse::class],
        'ApproveComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/ApproveComment', 'request' => ApproveCommentRequest::class, 'response' => ApproveCommentResponse::class],
        'HideComment' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/HideComment', 'request' => HideCommentRequest::class, 'response' => HideCommentResponse::class],
        'GetModerationSettings' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/GetModerationSettings', 'request' => GetModerationSettingsRequest::class, 'response' => GetModerationSettingsResponse::class],
        'UpdateModerationSettings' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/UpdateModerationSettings', 'request' => UpdateModerationSettingsRequest::class, 'response' => UpdateModerationSettingsResponse::class],
        'BlockCommenter' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/BlockCommenter', 'request' => BlockCommenterRequest::class, 'response' => BlockCommenterResponse::class],
        'UnblockCommenter' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/UnblockCommenter', 'request' => UnblockCommenterRequest::class, 'response' => UnblockCommenterResponse::class],
        'ListBlockedCommenters' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.CommentModerationService/ListBlockedCommenters', 'request' => ListBlockedCommentersRequest::class, 'response' => ListBlockedCommentersResponse::class],
    ];

    /**
     * @param ListReceivedCommentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReceivedComments(ListReceivedCommentsRequest|array $request, array $headers = []): ListReceivedCommentsResponse
    {
        return $this->callUnary('ListReceivedComments', $request, ListReceivedCommentsRequest::class, ListReceivedCommentsResponse::class, $headers);
    }

    /**
     * @param ApproveCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function approveComment(ApproveCommentRequest|array $request, array $headers = []): ApproveCommentResponse
    {
        return $this->callUnary('ApproveComment', $request, ApproveCommentRequest::class, ApproveCommentResponse::class, $headers);
    }

    /**
     * @param HideCommentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function hideComment(HideCommentRequest|array $request, array $headers = []): HideCommentResponse
    {
        return $this->callUnary('HideComment', $request, HideCommentRequest::class, HideCommentResponse::class, $headers);
    }

    /**
     * @param GetModerationSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getModerationSettings(GetModerationSettingsRequest|array $request, array $headers = []): GetModerationSettingsResponse
    {
        return $this->callUnary('GetModerationSettings', $request, GetModerationSettingsRequest::class, GetModerationSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateModerationSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateModerationSettings(UpdateModerationSettingsRequest|array $request, array $headers = []): UpdateModerationSettingsResponse
    {
        return $this->callUnary('UpdateModerationSettings', $request, UpdateModerationSettingsRequest::class, UpdateModerationSettingsResponse::class, $headers);
    }

    /**
     * @param BlockCommenterRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function blockCommenter(BlockCommenterRequest|array $request, array $headers = []): BlockCommenterResponse
    {
        return $this->callUnary('BlockCommenter', $request, BlockCommenterRequest::class, BlockCommenterResponse::class, $headers);
    }

    /**
     * @param UnblockCommenterRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unblockCommenter(UnblockCommenterRequest|array $request, array $headers = []): UnblockCommenterResponse
    {
        return $this->callUnary('UnblockCommenter', $request, UnblockCommenterRequest::class, UnblockCommenterResponse::class, $headers);
    }

    /**
     * @param ListBlockedCommentersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBlockedCommenters(ListBlockedCommentersRequest|array $request, array $headers = []): ListBlockedCommentersResponse
    {
        return $this->callUnary('ListBlockedCommenters', $request, ListBlockedCommentersRequest::class, ListBlockedCommentersResponse::class, $headers);
    }
}
