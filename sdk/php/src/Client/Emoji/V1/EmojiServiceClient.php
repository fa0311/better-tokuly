<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Emoji\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Emoji\V1\ClearRecentEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ClearRecentEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetCatalogChangesRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetCatalogChangesResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetCatalogRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetCatalogResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetDeckRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetDeckResponse;
use Tokuly\Sdk\Generated\Emoji\V1\GetEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\GetEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListAuthorEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListAuthorEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListCategoriesRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListCategoriesResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListNewestEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListNewestEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListPopularEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListPopularEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ListRecentEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ListRecentEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\RecordUseRequest;
use Tokuly\Sdk\Generated\Emoji\V1\RecordUseResponse;
use Tokuly\Sdk\Generated\Emoji\V1\ResetDeckRequest;
use Tokuly\Sdk\Generated\Emoji\V1\ResetDeckResponse;
use Tokuly\Sdk\Generated\Emoji\V1\SearchEmojiRequest;
use Tokuly\Sdk\Generated\Emoji\V1\SearchEmojiResponse;
use Tokuly\Sdk\Generated\Emoji\V1\SetDeckRequest;
use Tokuly\Sdk\Generated\Emoji\V1\SetDeckResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.emoji.v1.EmojiService`.
 */
final class EmojiServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.emoji.v1.EmojiService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetCatalog' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/GetCatalog', 'request' => GetCatalogRequest::class, 'response' => GetCatalogResponse::class],
        'GetCatalogChanges' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/GetCatalogChanges', 'request' => GetCatalogChangesRequest::class, 'response' => GetCatalogChangesResponse::class],
        'SearchEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/SearchEmoji', 'request' => SearchEmojiRequest::class, 'response' => SearchEmojiResponse::class],
        'ListPopularEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ListPopularEmoji', 'request' => ListPopularEmojiRequest::class, 'response' => ListPopularEmojiResponse::class],
        'ListNewestEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ListNewestEmoji', 'request' => ListNewestEmojiRequest::class, 'response' => ListNewestEmojiResponse::class],
        'GetEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/GetEmoji', 'request' => GetEmojiRequest::class, 'response' => GetEmojiResponse::class],
        'ListCategories' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ListCategories', 'request' => ListCategoriesRequest::class, 'response' => ListCategoriesResponse::class],
        'ListAuthorEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ListAuthorEmoji', 'request' => ListAuthorEmojiRequest::class, 'response' => ListAuthorEmojiResponse::class],
        'GetDeck' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/GetDeck', 'request' => GetDeckRequest::class, 'response' => GetDeckResponse::class],
        'SetDeck' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/SetDeck', 'request' => SetDeckRequest::class, 'response' => SetDeckResponse::class],
        'ResetDeck' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ResetDeck', 'request' => ResetDeckRequest::class, 'response' => ResetDeckResponse::class],
        'RecordUse' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/RecordUse', 'request' => RecordUseRequest::class, 'response' => RecordUseResponse::class],
        'ListRecentEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ListRecentEmoji', 'request' => ListRecentEmojiRequest::class, 'response' => ListRecentEmojiResponse::class],
        'ClearRecentEmoji' => ['kind' => 'unary', 'path' => '/tokuly.emoji.v1.EmojiService/ClearRecentEmoji', 'request' => ClearRecentEmojiRequest::class, 'response' => ClearRecentEmojiResponse::class],
    ];

    /**
     * @param GetCatalogRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCatalog(GetCatalogRequest|array $request, array $headers = []): GetCatalogResponse
    {
        return $this->callUnary('GetCatalog', $request, GetCatalogRequest::class, GetCatalogResponse::class, $headers);
    }

    /**
     * @param GetCatalogChangesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCatalogChanges(GetCatalogChangesRequest|array $request, array $headers = []): GetCatalogChangesResponse
    {
        return $this->callUnary('GetCatalogChanges', $request, GetCatalogChangesRequest::class, GetCatalogChangesResponse::class, $headers);
    }

    /**
     * @param SearchEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchEmoji(SearchEmojiRequest|array $request, array $headers = []): SearchEmojiResponse
    {
        return $this->callUnary('SearchEmoji', $request, SearchEmojiRequest::class, SearchEmojiResponse::class, $headers);
    }

    /**
     * @param ListPopularEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPopularEmoji(ListPopularEmojiRequest|array $request, array $headers = []): ListPopularEmojiResponse
    {
        return $this->callUnary('ListPopularEmoji', $request, ListPopularEmojiRequest::class, ListPopularEmojiResponse::class, $headers);
    }

    /**
     * @param ListNewestEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNewestEmoji(ListNewestEmojiRequest|array $request, array $headers = []): ListNewestEmojiResponse
    {
        return $this->callUnary('ListNewestEmoji', $request, ListNewestEmojiRequest::class, ListNewestEmojiResponse::class, $headers);
    }

    /**
     * @param GetEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getEmoji(GetEmojiRequest|array $request, array $headers = []): GetEmojiResponse
    {
        return $this->callUnary('GetEmoji', $request, GetEmojiRequest::class, GetEmojiResponse::class, $headers);
    }

    /**
     * @param ListCategoriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCategories(ListCategoriesRequest|array $request, array $headers = []): ListCategoriesResponse
    {
        return $this->callUnary('ListCategories', $request, ListCategoriesRequest::class, ListCategoriesResponse::class, $headers);
    }

    /**
     * @param ListAuthorEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAuthorEmoji(ListAuthorEmojiRequest|array $request, array $headers = []): ListAuthorEmojiResponse
    {
        return $this->callUnary('ListAuthorEmoji', $request, ListAuthorEmojiRequest::class, ListAuthorEmojiResponse::class, $headers);
    }

    /**
     * @param GetDeckRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDeck(GetDeckRequest|array $request, array $headers = []): GetDeckResponse
    {
        return $this->callUnary('GetDeck', $request, GetDeckRequest::class, GetDeckResponse::class, $headers);
    }

    /**
     * @param SetDeckRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setDeck(SetDeckRequest|array $request, array $headers = []): SetDeckResponse
    {
        return $this->callUnary('SetDeck', $request, SetDeckRequest::class, SetDeckResponse::class, $headers);
    }

    /**
     * @param ResetDeckRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resetDeck(ResetDeckRequest|array $request, array $headers = []): ResetDeckResponse
    {
        return $this->callUnary('ResetDeck', $request, ResetDeckRequest::class, ResetDeckResponse::class, $headers);
    }

    /**
     * @param RecordUseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordUse(RecordUseRequest|array $request, array $headers = []): RecordUseResponse
    {
        return $this->callUnary('RecordUse', $request, RecordUseRequest::class, RecordUseResponse::class, $headers);
    }

    /**
     * @param ListRecentEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRecentEmoji(ListRecentEmojiRequest|array $request, array $headers = []): ListRecentEmojiResponse
    {
        return $this->callUnary('ListRecentEmoji', $request, ListRecentEmojiRequest::class, ListRecentEmojiResponse::class, $headers);
    }

    /**
     * @param ClearRecentEmojiRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function clearRecentEmoji(ClearRecentEmojiRequest|array $request, array $headers = []): ClearRecentEmojiResponse
    {
        return $this->callUnary('ClearRecentEmoji', $request, ClearRecentEmojiRequest::class, ClearRecentEmojiResponse::class, $headers);
    }
}
