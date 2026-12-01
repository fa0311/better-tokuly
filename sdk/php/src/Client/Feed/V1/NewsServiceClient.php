<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Feed\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Feed\V1\GetNewsArticleRequest;
use Tokuly\Sdk\Generated\Feed\V1\GetNewsArticleResponse;
use Tokuly\Sdk\Generated\Feed\V1\GetNewsTrainingConsentRequest;
use Tokuly\Sdk\Generated\Feed\V1\GetNewsTrainingConsentResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsSourcesRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsSourcesResponse;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsTagsRequest;
use Tokuly\Sdk\Generated\Feed\V1\ListNewsTagsResponse;
use Tokuly\Sdk\Generated\Feed\V1\RecordNewsClickRequest;
use Tokuly\Sdk\Generated\Feed\V1\RecordNewsClickResponse;
use Tokuly\Sdk\Generated\Feed\V1\ResetNewsInterestsRequest;
use Tokuly\Sdk\Generated\Feed\V1\ResetNewsInterestsResponse;
use Tokuly\Sdk\Generated\Feed\V1\SendNewsFeedbackRequest;
use Tokuly\Sdk\Generated\Feed\V1\SendNewsFeedbackResponse;
use Tokuly\Sdk\Generated\Feed\V1\SetNewsTrainingConsentRequest;
use Tokuly\Sdk\Generated\Feed\V1\SetNewsTrainingConsentResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.feed.v1.NewsService`.
 */
final class NewsServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.feed.v1.NewsService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListNews' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/ListNews', 'request' => ListNewsRequest::class, 'response' => ListNewsResponse::class],
        'GetNewsArticle' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/GetNewsArticle', 'request' => GetNewsArticleRequest::class, 'response' => GetNewsArticleResponse::class],
        'RecordNewsClick' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/RecordNewsClick', 'request' => RecordNewsClickRequest::class, 'response' => RecordNewsClickResponse::class],
        'SendNewsFeedback' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/SendNewsFeedback', 'request' => SendNewsFeedbackRequest::class, 'response' => SendNewsFeedbackResponse::class],
        'ListNewsTags' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/ListNewsTags', 'request' => ListNewsTagsRequest::class, 'response' => ListNewsTagsResponse::class],
        'ResetNewsInterests' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/ResetNewsInterests', 'request' => ResetNewsInterestsRequest::class, 'response' => ResetNewsInterestsResponse::class],
        'ListNewsSources' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/ListNewsSources', 'request' => ListNewsSourcesRequest::class, 'response' => ListNewsSourcesResponse::class],
        'GetNewsTrainingConsent' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/GetNewsTrainingConsent', 'request' => GetNewsTrainingConsentRequest::class, 'response' => GetNewsTrainingConsentResponse::class],
        'SetNewsTrainingConsent' => ['kind' => 'unary', 'path' => '/tokuly.feed.v1.NewsService/SetNewsTrainingConsent', 'request' => SetNewsTrainingConsentRequest::class, 'response' => SetNewsTrainingConsentResponse::class],
    ];

    /**
     * @param ListNewsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNews(ListNewsRequest|array $request, array $headers = []): ListNewsResponse
    {
        return $this->callUnary('ListNews', $request, ListNewsRequest::class, ListNewsResponse::class, $headers);
    }

    /**
     * @param GetNewsArticleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNewsArticle(GetNewsArticleRequest|array $request, array $headers = []): GetNewsArticleResponse
    {
        return $this->callUnary('GetNewsArticle', $request, GetNewsArticleRequest::class, GetNewsArticleResponse::class, $headers);
    }

    /**
     * @param RecordNewsClickRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordNewsClick(RecordNewsClickRequest|array $request, array $headers = []): RecordNewsClickResponse
    {
        return $this->callUnary('RecordNewsClick', $request, RecordNewsClickRequest::class, RecordNewsClickResponse::class, $headers);
    }

    /**
     * @param SendNewsFeedbackRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendNewsFeedback(SendNewsFeedbackRequest|array $request, array $headers = []): SendNewsFeedbackResponse
    {
        return $this->callUnary('SendNewsFeedback', $request, SendNewsFeedbackRequest::class, SendNewsFeedbackResponse::class, $headers);
    }

    /**
     * @param ListNewsTagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNewsTags(ListNewsTagsRequest|array $request, array $headers = []): ListNewsTagsResponse
    {
        return $this->callUnary('ListNewsTags', $request, ListNewsTagsRequest::class, ListNewsTagsResponse::class, $headers);
    }

    /**
     * @param ResetNewsInterestsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resetNewsInterests(ResetNewsInterestsRequest|array $request, array $headers = []): ResetNewsInterestsResponse
    {
        return $this->callUnary('ResetNewsInterests', $request, ResetNewsInterestsRequest::class, ResetNewsInterestsResponse::class, $headers);
    }

    /**
     * @param ListNewsSourcesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNewsSources(ListNewsSourcesRequest|array $request, array $headers = []): ListNewsSourcesResponse
    {
        return $this->callUnary('ListNewsSources', $request, ListNewsSourcesRequest::class, ListNewsSourcesResponse::class, $headers);
    }

    /**
     * @param GetNewsTrainingConsentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNewsTrainingConsent(GetNewsTrainingConsentRequest|array $request, array $headers = []): GetNewsTrainingConsentResponse
    {
        return $this->callUnary('GetNewsTrainingConsent', $request, GetNewsTrainingConsentRequest::class, GetNewsTrainingConsentResponse::class, $headers);
    }

    /**
     * @param SetNewsTrainingConsentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setNewsTrainingConsent(SetNewsTrainingConsentRequest|array $request, array $headers = []): SetNewsTrainingConsentResponse
    {
        return $this->callUnary('SetNewsTrainingConsent', $request, SetNewsTrainingConsentRequest::class, SetNewsTrainingConsentResponse::class, $headers);
    }
}
