<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Engagement\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Engagement\V1\GetReactionSettingsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\GetReactionSettingsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyReactionsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListMyReactionsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\ListReactionsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\ListReactionsResponse;
use Tokuly\Sdk\Generated\Engagement\V1\RemoveReactionRequest;
use Tokuly\Sdk\Generated\Engagement\V1\RemoveReactionResponse;
use Tokuly\Sdk\Generated\Engagement\V1\SetReactionRequest;
use Tokuly\Sdk\Generated\Engagement\V1\SetReactionResponse;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateReactionSettingsRequest;
use Tokuly\Sdk\Generated\Engagement\V1\UpdateReactionSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.engagement.v1.ReactionService`.
 */
final class ReactionServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.engagement.v1.ReactionService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SetReaction' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/SetReaction', 'request' => SetReactionRequest::class, 'response' => SetReactionResponse::class],
        'RemoveReaction' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/RemoveReaction', 'request' => RemoveReactionRequest::class, 'response' => RemoveReactionResponse::class],
        'ListReactions' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/ListReactions', 'request' => ListReactionsRequest::class, 'response' => ListReactionsResponse::class],
        'ListMyReactions' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/ListMyReactions', 'request' => ListMyReactionsRequest::class, 'response' => ListMyReactionsResponse::class],
        'GetReactionSettings' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/GetReactionSettings', 'request' => GetReactionSettingsRequest::class, 'response' => GetReactionSettingsResponse::class],
        'UpdateReactionSettings' => ['kind' => 'unary', 'path' => '/tokuly.engagement.v1.ReactionService/UpdateReactionSettings', 'request' => UpdateReactionSettingsRequest::class, 'response' => UpdateReactionSettingsResponse::class],
    ];

    /**
     * @param SetReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setReaction(SetReactionRequest|array $request, array $headers = []): SetReactionResponse
    {
        return $this->callUnary('SetReaction', $request, SetReactionRequest::class, SetReactionResponse::class, $headers);
    }

    /**
     * @param RemoveReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeReaction(RemoveReactionRequest|array $request, array $headers = []): RemoveReactionResponse
    {
        return $this->callUnary('RemoveReaction', $request, RemoveReactionRequest::class, RemoveReactionResponse::class, $headers);
    }

    /**
     * @param ListReactionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listReactions(ListReactionsRequest|array $request, array $headers = []): ListReactionsResponse
    {
        return $this->callUnary('ListReactions', $request, ListReactionsRequest::class, ListReactionsResponse::class, $headers);
    }

    /**
     * @param ListMyReactionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyReactions(ListMyReactionsRequest|array $request, array $headers = []): ListMyReactionsResponse
    {
        return $this->callUnary('ListMyReactions', $request, ListMyReactionsRequest::class, ListMyReactionsResponse::class, $headers);
    }

    /**
     * @param GetReactionSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getReactionSettings(GetReactionSettingsRequest|array $request, array $headers = []): GetReactionSettingsResponse
    {
        return $this->callUnary('GetReactionSettings', $request, GetReactionSettingsRequest::class, GetReactionSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateReactionSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateReactionSettings(UpdateReactionSettingsRequest|array $request, array $headers = []): UpdateReactionSettingsResponse
    {
        return $this->callUnary('UpdateReactionSettings', $request, UpdateReactionSettingsRequest::class, UpdateReactionSettingsResponse::class, $headers);
    }
}
