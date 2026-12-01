<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\CreateTokenRequest;
use Tokuly\Sdk\Generated\Dev\V1\CreateTokenResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetCurrentTokenRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetCurrentTokenResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListScopesRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListScopesResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListTokensRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListTokensResponse;
use Tokuly\Sdk\Generated\Dev\V1\RevokeTokenRequest;
use Tokuly\Sdk\Generated\Dev\V1\RevokeTokenResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.TokenService`.
 */
final class TokenServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.TokenService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListScopes' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.TokenService/ListScopes', 'request' => ListScopesRequest::class, 'response' => ListScopesResponse::class],
        'CreateToken' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.TokenService/CreateToken', 'request' => CreateTokenRequest::class, 'response' => CreateTokenResponse::class],
        'ListTokens' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.TokenService/ListTokens', 'request' => ListTokensRequest::class, 'response' => ListTokensResponse::class],
        'RevokeToken' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.TokenService/RevokeToken', 'request' => RevokeTokenRequest::class, 'response' => RevokeTokenResponse::class],
        'GetCurrentToken' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.TokenService/GetCurrentToken', 'request' => GetCurrentTokenRequest::class, 'response' => GetCurrentTokenResponse::class],
    ];

    /**
     * @param ListScopesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listScopes(ListScopesRequest|array $request, array $headers = []): ListScopesResponse
    {
        return $this->callUnary('ListScopes', $request, ListScopesRequest::class, ListScopesResponse::class, $headers);
    }

    /**
     * @param CreateTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createToken(CreateTokenRequest|array $request, array $headers = []): CreateTokenResponse
    {
        return $this->callUnary('CreateToken', $request, CreateTokenRequest::class, CreateTokenResponse::class, $headers);
    }

    /**
     * @param ListTokensRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTokens(ListTokensRequest|array $request, array $headers = []): ListTokensResponse
    {
        return $this->callUnary('ListTokens', $request, ListTokensRequest::class, ListTokensResponse::class, $headers);
    }

    /**
     * @param RevokeTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeToken(RevokeTokenRequest|array $request, array $headers = []): RevokeTokenResponse
    {
        return $this->callUnary('RevokeToken', $request, RevokeTokenRequest::class, RevokeTokenResponse::class, $headers);
    }

    /**
     * @param GetCurrentTokenRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCurrentToken(GetCurrentTokenRequest|array $request, array $headers = []): GetCurrentTokenResponse
    {
        return $this->callUnary('GetCurrentToken', $request, GetCurrentTokenRequest::class, GetCurrentTokenResponse::class, $headers);
    }
}
