<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Moments\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Moments\V1\DeleteRealmojiRequest;
use Tokuly\Sdk\Generated\Moments\V1\DeleteRealmojiResponse;
use Tokuly\Sdk\Generated\Moments\V1\ListReactionsRequest;
use Tokuly\Sdk\Generated\Moments\V1\ListReactionsResponse;
use Tokuly\Sdk\Generated\Moments\V1\ListRealmojisRequest;
use Tokuly\Sdk\Generated\Moments\V1\ListRealmojisResponse;
use Tokuly\Sdk\Generated\Moments\V1\ReactRequest;
use Tokuly\Sdk\Generated\Moments\V1\ReactResponse;
use Tokuly\Sdk\Generated\Moments\V1\RemoveReactionRequest;
use Tokuly\Sdk\Generated\Moments\V1\RemoveReactionResponse;
use Tokuly\Sdk\Generated\Moments\V1\SetRealmojiRequest;
use Tokuly\Sdk\Generated\Moments\V1\SetRealmojiResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.moments.v1.MomentReactionService`.
 */
final class MomentReactionServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.moments.v1.MomentReactionService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'React' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/React', 'request' => ReactRequest::class, 'response' => ReactResponse::class],
        'RemoveReaction' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/RemoveReaction', 'request' => RemoveReactionRequest::class, 'response' => RemoveReactionResponse::class],
        'ListReactions' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/ListReactions', 'request' => ListReactionsRequest::class, 'response' => ListReactionsResponse::class],
        'ListRealmojis' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/ListRealmojis', 'request' => ListRealmojisRequest::class, 'response' => ListRealmojisResponse::class],
        'SetRealmoji' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/SetRealmoji', 'request' => SetRealmojiRequest::class, 'response' => SetRealmojiResponse::class],
        'DeleteRealmoji' => ['kind' => 'unary', 'path' => '/tokuly.moments.v1.MomentReactionService/DeleteRealmoji', 'request' => DeleteRealmojiRequest::class, 'response' => DeleteRealmojiResponse::class],
    ];

    /**
     * @param ReactRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function react(ReactRequest|array $request, array $headers = []): ReactResponse
    {
        return $this->callUnary('React', $request, ReactRequest::class, ReactResponse::class, $headers);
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
     * @param ListRealmojisRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRealmojis(ListRealmojisRequest|array $request, array $headers = []): ListRealmojisResponse
    {
        return $this->callUnary('ListRealmojis', $request, ListRealmojisRequest::class, ListRealmojisResponse::class, $headers);
    }

    /**
     * @param SetRealmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setRealmoji(SetRealmojiRequest|array $request, array $headers = []): SetRealmojiResponse
    {
        return $this->callUnary('SetRealmoji', $request, SetRealmojiRequest::class, SetRealmojiResponse::class, $headers);
    }

    /**
     * @param DeleteRealmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteRealmoji(DeleteRealmojiRequest|array $request, array $headers = []): DeleteRealmojiResponse
    {
        return $this->callUnary('DeleteRealmoji', $request, DeleteRealmojiRequest::class, DeleteRealmojiResponse::class, $headers);
    }
}
