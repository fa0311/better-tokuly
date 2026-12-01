<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Emoji\V1\CheckNameRequest;
use Tokuly\Sdk\Generated\Emoji\V1\CheckNameResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetSubmitterProfileRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetSubmitterProfileResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListMySubmissionsRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListMySubmissionsResponse;
use Tokuly\Sdk\Generated\Emoji\V1\SubmitEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\SubmitEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\UpdateSubmissionRequest;
use Tokuly\Sdk\Generated\Emoji\V1\UpdateSubmissionResponse;
use Tokuly\Sdk\Generated\Emoji\V1\WithdrawSubmissionRequest;
use Tokuly\Sdk\Generated\Emoji\V1\WithdrawSubmissionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.emoji.v1.EmojiSubmissionService`.
 */
final class EmojiSubmissionServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.emoji.v1.EmojiSubmissionService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetSubmitterProfile' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/GetSubmitterProfile', 'request' => GetSubmitterProfileRequest::class, 'response' => GetSubmitterProfileResponse::class],
        'CheckName' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/CheckName', 'request' => CheckNameRequest::class, 'response' => CheckNameResponse::class],
        'SubmitEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/SubmitEmoji', 'request' => SubmitEmojiRequest::class, 'response' => SubmitEmojiResponse::class],
        'UpdateSubmission' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/UpdateSubmission', 'request' => UpdateSubmissionRequest::class, 'response' => UpdateSubmissionResponse::class],
        'WithdrawSubmission' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/WithdrawSubmission', 'request' => WithdrawSubmissionRequest::class, 'response' => WithdrawSubmissionResponse::class],
        'ListMySubmissions' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiSubmissionService/ListMySubmissions', 'request' => ListMySubmissionsRequest::class, 'response' => ListMySubmissionsResponse::class],
    ];

    /**
     * @param GetSubmitterProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSubmitterProfile(GetSubmitterProfileRequest|array $request, array $headers = []): GetSubmitterProfileResponse
    {
        return $this->callUnary('GetSubmitterProfile', $request, GetSubmitterProfileRequest::class, GetSubmitterProfileResponse::class, $headers);
    }

    /**
     * @param CheckNameRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkName(CheckNameRequest|array $request, array $headers = []): CheckNameResponse
    {
        return $this->callUnary('CheckName', $request, CheckNameRequest::class, CheckNameResponse::class, $headers);
    }

    /**
     * @param SubmitEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function submitEmoji(SubmitEmojiRequest|array $request, array $headers = []): SubmitEmojiResponse
    {
        return $this->callUnary('SubmitEmoji', $request, SubmitEmojiRequest::class, SubmitEmojiResponse::class, $headers);
    }

    /**
     * @param UpdateSubmissionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSubmission(UpdateSubmissionRequest|array $request, array $headers = []): UpdateSubmissionResponse
    {
        return $this->callUnary('UpdateSubmission', $request, UpdateSubmissionRequest::class, UpdateSubmissionResponse::class, $headers);
    }

    /**
     * @param WithdrawSubmissionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function withdrawSubmission(WithdrawSubmissionRequest|array $request, array $headers = []): WithdrawSubmissionResponse
    {
        return $this->callUnary('WithdrawSubmission', $request, WithdrawSubmissionRequest::class, WithdrawSubmissionResponse::class, $headers);
    }

    /**
     * @param ListMySubmissionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMySubmissions(ListMySubmissionsRequest|array $request, array $headers = []): ListMySubmissionsResponse
    {
        return $this->callUnary('ListMySubmissions', $request, ListMySubmissionsRequest::class, ListMySubmissionsResponse::class, $headers);
    }
}
