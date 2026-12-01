<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\CreateHighlightRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateHighlightResponse;
use Tokuly\Sdk\Generated\Notes\V1\CreateStoryRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateStoryResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteHighlightRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteHighlightResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteStoryRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteStoryResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetHighlightRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetHighlightResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryCalendarRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryCalendarResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryTrayRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetStoryTrayResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListArchivedStoriesRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListArchivedStoriesResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListHighlightsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListHighlightsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListStoryViewersRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListStoryViewersResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListUserStoriesRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListUserStoriesResponse;
use Tokuly\Sdk\Generated\Notes\V1\MarkStoryViewedRequest;
use Tokuly\Sdk\Generated\Notes\V1\MarkStoryViewedResponse;
use Tokuly\Sdk\Generated\Notes\V1\ReactToStoryRequest;
use Tokuly\Sdk\Generated\Notes\V1\ReactToStoryResponse;
use Tokuly\Sdk\Generated\Notes\V1\RemoveStoryReactionRequest;
use Tokuly\Sdk\Generated\Notes\V1\RemoveStoryReactionResponse;
use Tokuly\Sdk\Generated\Notes\V1\ReorderHighlightsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ReorderHighlightsResponse;
use Tokuly\Sdk\Generated\Notes\V1\UpdateHighlightRequest;
use Tokuly\Sdk\Generated\Notes\V1\UpdateHighlightResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.StoryService`.
 */
final class StoryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.StoryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateStory' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/CreateStory', 'request' => CreateStoryRequest::class, 'response' => CreateStoryResponse::class],
        'DeleteStory' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/DeleteStory', 'request' => DeleteStoryRequest::class, 'response' => DeleteStoryResponse::class],
        'GetStory' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/GetStory', 'request' => GetStoryRequest::class, 'response' => GetStoryResponse::class],
        'GetStoryTray' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/GetStoryTray', 'request' => GetStoryTrayRequest::class, 'response' => GetStoryTrayResponse::class],
        'ListUserStories' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ListUserStories', 'request' => ListUserStoriesRequest::class, 'response' => ListUserStoriesResponse::class],
        'MarkStoryViewed' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/MarkStoryViewed', 'request' => MarkStoryViewedRequest::class, 'response' => MarkStoryViewedResponse::class],
        'ListStoryViewers' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ListStoryViewers', 'request' => ListStoryViewersRequest::class, 'response' => ListStoryViewersResponse::class],
        'ReactToStory' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ReactToStory', 'request' => ReactToStoryRequest::class, 'response' => ReactToStoryResponse::class],
        'RemoveStoryReaction' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/RemoveStoryReaction', 'request' => RemoveStoryReactionRequest::class, 'response' => RemoveStoryReactionResponse::class],
        'GetStoryCalendar' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/GetStoryCalendar', 'request' => GetStoryCalendarRequest::class, 'response' => GetStoryCalendarResponse::class],
        'ListArchivedStories' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ListArchivedStories', 'request' => ListArchivedStoriesRequest::class, 'response' => ListArchivedStoriesResponse::class],
        'CreateHighlight' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/CreateHighlight', 'request' => CreateHighlightRequest::class, 'response' => CreateHighlightResponse::class],
        'UpdateHighlight' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/UpdateHighlight', 'request' => UpdateHighlightRequest::class, 'response' => UpdateHighlightResponse::class],
        'DeleteHighlight' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/DeleteHighlight', 'request' => DeleteHighlightRequest::class, 'response' => DeleteHighlightResponse::class],
        'ReorderHighlights' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ReorderHighlights', 'request' => ReorderHighlightsRequest::class, 'response' => ReorderHighlightsResponse::class],
        'ListHighlights' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/ListHighlights', 'request' => ListHighlightsRequest::class, 'response' => ListHighlightsResponse::class],
        'GetHighlight' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.StoryService/GetHighlight', 'request' => GetHighlightRequest::class, 'response' => GetHighlightResponse::class],
    ];

    /**
     * @param CreateStoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createStory(CreateStoryRequest|array $request, array $headers = []): CreateStoryResponse
    {
        return $this->callUnary('CreateStory', $request, CreateStoryRequest::class, CreateStoryResponse::class, $headers);
    }

    /**
     * @param DeleteStoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteStory(DeleteStoryRequest|array $request, array $headers = []): DeleteStoryResponse
    {
        return $this->callUnary('DeleteStory', $request, DeleteStoryRequest::class, DeleteStoryResponse::class, $headers);
    }

    /**
     * @param GetStoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStory(GetStoryRequest|array $request, array $headers = []): GetStoryResponse
    {
        return $this->callUnary('GetStory', $request, GetStoryRequest::class, GetStoryResponse::class, $headers);
    }

    /**
     * @param GetStoryTrayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStoryTray(GetStoryTrayRequest|array $request, array $headers = []): GetStoryTrayResponse
    {
        return $this->callUnary('GetStoryTray', $request, GetStoryTrayRequest::class, GetStoryTrayResponse::class, $headers);
    }

    /**
     * @param ListUserStoriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listUserStories(ListUserStoriesRequest|array $request, array $headers = []): ListUserStoriesResponse
    {
        return $this->callUnary('ListUserStories', $request, ListUserStoriesRequest::class, ListUserStoriesResponse::class, $headers);
    }

    /**
     * @param MarkStoryViewedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function markStoryViewed(MarkStoryViewedRequest|array $request, array $headers = []): MarkStoryViewedResponse
    {
        return $this->callUnary('MarkStoryViewed', $request, MarkStoryViewedRequest::class, MarkStoryViewedResponse::class, $headers);
    }

    /**
     * @param ListStoryViewersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStoryViewers(ListStoryViewersRequest|array $request, array $headers = []): ListStoryViewersResponse
    {
        return $this->callUnary('ListStoryViewers', $request, ListStoryViewersRequest::class, ListStoryViewersResponse::class, $headers);
    }

    /**
     * @param ReactToStoryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reactToStory(ReactToStoryRequest|array $request, array $headers = []): ReactToStoryResponse
    {
        return $this->callUnary('ReactToStory', $request, ReactToStoryRequest::class, ReactToStoryResponse::class, $headers);
    }

    /**
     * @param RemoveStoryReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeStoryReaction(RemoveStoryReactionRequest|array $request, array $headers = []): RemoveStoryReactionResponse
    {
        return $this->callUnary('RemoveStoryReaction', $request, RemoveStoryReactionRequest::class, RemoveStoryReactionResponse::class, $headers);
    }

    /**
     * @param GetStoryCalendarRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStoryCalendar(GetStoryCalendarRequest|array $request, array $headers = []): GetStoryCalendarResponse
    {
        return $this->callUnary('GetStoryCalendar', $request, GetStoryCalendarRequest::class, GetStoryCalendarResponse::class, $headers);
    }

    /**
     * @param ListArchivedStoriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listArchivedStories(ListArchivedStoriesRequest|array $request, array $headers = []): ListArchivedStoriesResponse
    {
        return $this->callUnary('ListArchivedStories', $request, ListArchivedStoriesRequest::class, ListArchivedStoriesResponse::class, $headers);
    }

    /**
     * @param CreateHighlightRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createHighlight(CreateHighlightRequest|array $request, array $headers = []): CreateHighlightResponse
    {
        return $this->callUnary('CreateHighlight', $request, CreateHighlightRequest::class, CreateHighlightResponse::class, $headers);
    }

    /**
     * @param UpdateHighlightRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateHighlight(UpdateHighlightRequest|array $request, array $headers = []): UpdateHighlightResponse
    {
        return $this->callUnary('UpdateHighlight', $request, UpdateHighlightRequest::class, UpdateHighlightResponse::class, $headers);
    }

    /**
     * @param DeleteHighlightRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteHighlight(DeleteHighlightRequest|array $request, array $headers = []): DeleteHighlightResponse
    {
        return $this->callUnary('DeleteHighlight', $request, DeleteHighlightRequest::class, DeleteHighlightResponse::class, $headers);
    }

    /**
     * @param ReorderHighlightsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reorderHighlights(ReorderHighlightsRequest|array $request, array $headers = []): ReorderHighlightsResponse
    {
        return $this->callUnary('ReorderHighlights', $request, ReorderHighlightsRequest::class, ReorderHighlightsResponse::class, $headers);
    }

    /**
     * @param ListHighlightsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listHighlights(ListHighlightsRequest|array $request, array $headers = []): ListHighlightsResponse
    {
        return $this->callUnary('ListHighlights', $request, ListHighlightsRequest::class, ListHighlightsResponse::class, $headers);
    }

    /**
     * @param GetHighlightRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHighlight(GetHighlightRequest|array $request, array $headers = []): GetHighlightResponse
    {
        return $this->callUnary('GetHighlight', $request, GetHighlightRequest::class, GetHighlightResponse::class, $headers);
    }
}
