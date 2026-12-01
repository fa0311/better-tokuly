<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notes\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notes\V1\AgreeToNoteRulesRequest;
use Tokuly\Sdk\Generated\Notes\V1\AgreeToNoteRulesResponse;
use Tokuly\Sdk\Generated\Notes\V1\BatchGetNotesRequest;
use Tokuly\Sdk\Generated\Notes\V1\BatchGetNotesResponse;
use Tokuly\Sdk\Generated\Notes\V1\CreateNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\CreateNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\DeleteNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\DeleteNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\EditNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\EditNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetFollowingTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetFollowingTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetGlobalTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetGlobalTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetHashtagTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetHashtagTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetHomeTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetHomeTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetMentionsTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetMentionsTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteAnalyticsRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteAnalyticsResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteRulesRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteRulesResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteThreadRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetNoteThreadResponse;
use Tokuly\Sdk\Generated\Notes\V1\GetUserTimelineRequest;
use Tokuly\Sdk\Generated\Notes\V1\GetUserTimelineResponse;
use Tokuly\Sdk\Generated\Notes\V1\LikeNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\LikeNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteEditsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteEditsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteLikersRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteLikersResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteQuotesRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteQuotesResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteRenotersRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListNoteRenotersResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListTrendingHashtagsRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListTrendingHashtagsResponse;
use Tokuly\Sdk\Generated\Notes\V1\ListTrendingNotesRequest;
use Tokuly\Sdk\Generated\Notes\V1\ListTrendingNotesResponse;
use Tokuly\Sdk\Generated\Notes\V1\PinNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\PinNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\RecordNoteViewsRequest;
use Tokuly\Sdk\Generated\Notes\V1\RecordNoteViewsResponse;
use Tokuly\Sdk\Generated\Notes\V1\RedraftNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\RedraftNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\RenoteNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\RenoteNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\SearchHashtagsRequest;
use Tokuly\Sdk\Generated\Notes\V1\SearchHashtagsResponse;
use Tokuly\Sdk\Generated\Notes\V1\SetNoteVisibilityRequest;
use Tokuly\Sdk\Generated\Notes\V1\SetNoteVisibilityResponse;
use Tokuly\Sdk\Generated\Notes\V1\UndoRenoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\UndoRenoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnlikeNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnlikeNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\UnpinNoteRequest;
use Tokuly\Sdk\Generated\Notes\V1\UnpinNoteResponse;
use Tokuly\Sdk\Generated\Notes\V1\VotePollRequest;
use Tokuly\Sdk\Generated\Notes\V1\VotePollResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notes.v1.NoteService`.
 */
final class NoteServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notes.v1.NoteService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetNoteRules' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetNoteRules', 'request' => GetNoteRulesRequest::class, 'response' => GetNoteRulesResponse::class],
        'AgreeToNoteRules' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/AgreeToNoteRules', 'request' => AgreeToNoteRulesRequest::class, 'response' => AgreeToNoteRulesResponse::class],
        'CreateNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/CreateNote', 'request' => CreateNoteRequest::class, 'response' => CreateNoteResponse::class],
        'DeleteNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/DeleteNote', 'request' => DeleteNoteRequest::class, 'response' => DeleteNoteResponse::class],
        'SetNoteVisibility' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/SetNoteVisibility', 'request' => SetNoteVisibilityRequest::class, 'response' => SetNoteVisibilityResponse::class],
        'PinNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/PinNote', 'request' => PinNoteRequest::class, 'response' => PinNoteResponse::class],
        'UnpinNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/UnpinNote', 'request' => UnpinNoteRequest::class, 'response' => UnpinNoteResponse::class],
        'EditNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/EditNote', 'request' => EditNoteRequest::class, 'response' => EditNoteResponse::class],
        'ListNoteEdits' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListNoteEdits', 'request' => ListNoteEditsRequest::class, 'response' => ListNoteEditsResponse::class],
        'RedraftNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/RedraftNote', 'request' => RedraftNoteRequest::class, 'response' => RedraftNoteResponse::class],
        'VotePoll' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/VotePoll', 'request' => VotePollRequest::class, 'response' => VotePollResponse::class],
        'GetNoteAnalytics' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetNoteAnalytics', 'request' => GetNoteAnalyticsRequest::class, 'response' => GetNoteAnalyticsResponse::class],
        'GetNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetNote', 'request' => GetNoteRequest::class, 'response' => GetNoteResponse::class],
        'BatchGetNotes' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/BatchGetNotes', 'request' => BatchGetNotesRequest::class, 'response' => BatchGetNotesResponse::class],
        'GetNoteThread' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetNoteThread', 'request' => GetNoteThreadRequest::class, 'response' => GetNoteThreadResponse::class],
        'ListNoteQuotes' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListNoteQuotes', 'request' => ListNoteQuotesRequest::class, 'response' => ListNoteQuotesResponse::class],
        'RecordNoteViews' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/RecordNoteViews', 'request' => RecordNoteViewsRequest::class, 'response' => RecordNoteViewsResponse::class],
        'LikeNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/LikeNote', 'request' => LikeNoteRequest::class, 'response' => LikeNoteResponse::class],
        'UnlikeNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/UnlikeNote', 'request' => UnlikeNoteRequest::class, 'response' => UnlikeNoteResponse::class],
        'RenoteNote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/RenoteNote', 'request' => RenoteNoteRequest::class, 'response' => RenoteNoteResponse::class],
        'UndoRenote' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/UndoRenote', 'request' => UndoRenoteRequest::class, 'response' => UndoRenoteResponse::class],
        'ListNoteLikers' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListNoteLikers', 'request' => ListNoteLikersRequest::class, 'response' => ListNoteLikersResponse::class],
        'ListNoteRenoters' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListNoteRenoters', 'request' => ListNoteRenotersRequest::class, 'response' => ListNoteRenotersResponse::class],
        'GetHomeTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetHomeTimeline', 'request' => GetHomeTimelineRequest::class, 'response' => GetHomeTimelineResponse::class],
        'GetFollowingTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetFollowingTimeline', 'request' => GetFollowingTimelineRequest::class, 'response' => GetFollowingTimelineResponse::class],
        'GetGlobalTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetGlobalTimeline', 'request' => GetGlobalTimelineRequest::class, 'response' => GetGlobalTimelineResponse::class],
        'GetUserTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetUserTimeline', 'request' => GetUserTimelineRequest::class, 'response' => GetUserTimelineResponse::class],
        'GetHashtagTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetHashtagTimeline', 'request' => GetHashtagTimelineRequest::class, 'response' => GetHashtagTimelineResponse::class],
        'GetMentionsTimeline' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/GetMentionsTimeline', 'request' => GetMentionsTimelineRequest::class, 'response' => GetMentionsTimelineResponse::class],
        'ListTrendingHashtags' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListTrendingHashtags', 'request' => ListTrendingHashtagsRequest::class, 'response' => ListTrendingHashtagsResponse::class],
        'ListTrendingNotes' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/ListTrendingNotes', 'request' => ListTrendingNotesRequest::class, 'response' => ListTrendingNotesResponse::class],
        'SearchHashtags' => ['kind' => 'unary', 'path' => '/tokuly.notes.v1.NoteService/SearchHashtags', 'request' => SearchHashtagsRequest::class, 'response' => SearchHashtagsResponse::class],
    ];

    /**
     * @param GetNoteRulesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNoteRules(GetNoteRulesRequest|array $request, array $headers = []): GetNoteRulesResponse
    {
        return $this->callUnary('GetNoteRules', $request, GetNoteRulesRequest::class, GetNoteRulesResponse::class, $headers);
    }

    /**
     * @param AgreeToNoteRulesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function agreeToNoteRules(AgreeToNoteRulesRequest|array $request, array $headers = []): AgreeToNoteRulesResponse
    {
        return $this->callUnary('AgreeToNoteRules', $request, AgreeToNoteRulesRequest::class, AgreeToNoteRulesResponse::class, $headers);
    }

    /**
     * @param CreateNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createNote(CreateNoteRequest|array $request, array $headers = []): CreateNoteResponse
    {
        return $this->callUnary('CreateNote', $request, CreateNoteRequest::class, CreateNoteResponse::class, $headers);
    }

    /**
     * @param DeleteNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteNote(DeleteNoteRequest|array $request, array $headers = []): DeleteNoteResponse
    {
        return $this->callUnary('DeleteNote', $request, DeleteNoteRequest::class, DeleteNoteResponse::class, $headers);
    }

    /**
     * @param SetNoteVisibilityRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setNoteVisibility(SetNoteVisibilityRequest|array $request, array $headers = []): SetNoteVisibilityResponse
    {
        return $this->callUnary('SetNoteVisibility', $request, SetNoteVisibilityRequest::class, SetNoteVisibilityResponse::class, $headers);
    }

    /**
     * @param PinNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinNote(PinNoteRequest|array $request, array $headers = []): PinNoteResponse
    {
        return $this->callUnary('PinNote', $request, PinNoteRequest::class, PinNoteResponse::class, $headers);
    }

    /**
     * @param UnpinNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unpinNote(UnpinNoteRequest|array $request, array $headers = []): UnpinNoteResponse
    {
        return $this->callUnary('UnpinNote', $request, UnpinNoteRequest::class, UnpinNoteResponse::class, $headers);
    }

    /**
     * @param EditNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function editNote(EditNoteRequest|array $request, array $headers = []): EditNoteResponse
    {
        return $this->callUnary('EditNote', $request, EditNoteRequest::class, EditNoteResponse::class, $headers);
    }

    /**
     * @param ListNoteEditsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNoteEdits(ListNoteEditsRequest|array $request, array $headers = []): ListNoteEditsResponse
    {
        return $this->callUnary('ListNoteEdits', $request, ListNoteEditsRequest::class, ListNoteEditsResponse::class, $headers);
    }

    /**
     * @param RedraftNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function redraftNote(RedraftNoteRequest|array $request, array $headers = []): RedraftNoteResponse
    {
        return $this->callUnary('RedraftNote', $request, RedraftNoteRequest::class, RedraftNoteResponse::class, $headers);
    }

    /**
     * @param VotePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function votePoll(VotePollRequest|array $request, array $headers = []): VotePollResponse
    {
        return $this->callUnary('VotePoll', $request, VotePollRequest::class, VotePollResponse::class, $headers);
    }

    /**
     * @param GetNoteAnalyticsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNoteAnalytics(GetNoteAnalyticsRequest|array $request, array $headers = []): GetNoteAnalyticsResponse
    {
        return $this->callUnary('GetNoteAnalytics', $request, GetNoteAnalyticsRequest::class, GetNoteAnalyticsResponse::class, $headers);
    }

    /**
     * @param GetNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNote(GetNoteRequest|array $request, array $headers = []): GetNoteResponse
    {
        return $this->callUnary('GetNote', $request, GetNoteRequest::class, GetNoteResponse::class, $headers);
    }

    /**
     * @param BatchGetNotesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function batchGetNotes(BatchGetNotesRequest|array $request, array $headers = []): BatchGetNotesResponse
    {
        return $this->callUnary('BatchGetNotes', $request, BatchGetNotesRequest::class, BatchGetNotesResponse::class, $headers);
    }

    /**
     * @param GetNoteThreadRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNoteThread(GetNoteThreadRequest|array $request, array $headers = []): GetNoteThreadResponse
    {
        return $this->callUnary('GetNoteThread', $request, GetNoteThreadRequest::class, GetNoteThreadResponse::class, $headers);
    }

    /**
     * @param ListNoteQuotesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNoteQuotes(ListNoteQuotesRequest|array $request, array $headers = []): ListNoteQuotesResponse
    {
        return $this->callUnary('ListNoteQuotes', $request, ListNoteQuotesRequest::class, ListNoteQuotesResponse::class, $headers);
    }

    /**
     * @param RecordNoteViewsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recordNoteViews(RecordNoteViewsRequest|array $request, array $headers = []): RecordNoteViewsResponse
    {
        return $this->callUnary('RecordNoteViews', $request, RecordNoteViewsRequest::class, RecordNoteViewsResponse::class, $headers);
    }

    /**
     * @param LikeNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function likeNote(LikeNoteRequest|array $request, array $headers = []): LikeNoteResponse
    {
        return $this->callUnary('LikeNote', $request, LikeNoteRequest::class, LikeNoteResponse::class, $headers);
    }

    /**
     * @param UnlikeNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unlikeNote(UnlikeNoteRequest|array $request, array $headers = []): UnlikeNoteResponse
    {
        return $this->callUnary('UnlikeNote', $request, UnlikeNoteRequest::class, UnlikeNoteResponse::class, $headers);
    }

    /**
     * @param RenoteNoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function renoteNote(RenoteNoteRequest|array $request, array $headers = []): RenoteNoteResponse
    {
        return $this->callUnary('RenoteNote', $request, RenoteNoteRequest::class, RenoteNoteResponse::class, $headers);
    }

    /**
     * @param UndoRenoteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function undoRenote(UndoRenoteRequest|array $request, array $headers = []): UndoRenoteResponse
    {
        return $this->callUnary('UndoRenote', $request, UndoRenoteRequest::class, UndoRenoteResponse::class, $headers);
    }

    /**
     * @param ListNoteLikersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNoteLikers(ListNoteLikersRequest|array $request, array $headers = []): ListNoteLikersResponse
    {
        return $this->callUnary('ListNoteLikers', $request, ListNoteLikersRequest::class, ListNoteLikersResponse::class, $headers);
    }

    /**
     * @param ListNoteRenotersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listNoteRenoters(ListNoteRenotersRequest|array $request, array $headers = []): ListNoteRenotersResponse
    {
        return $this->callUnary('ListNoteRenoters', $request, ListNoteRenotersRequest::class, ListNoteRenotersResponse::class, $headers);
    }

    /**
     * @param GetHomeTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHomeTimeline(GetHomeTimelineRequest|array $request, array $headers = []): GetHomeTimelineResponse
    {
        return $this->callUnary('GetHomeTimeline', $request, GetHomeTimelineRequest::class, GetHomeTimelineResponse::class, $headers);
    }

    /**
     * @param GetFollowingTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFollowingTimeline(GetFollowingTimelineRequest|array $request, array $headers = []): GetFollowingTimelineResponse
    {
        return $this->callUnary('GetFollowingTimeline', $request, GetFollowingTimelineRequest::class, GetFollowingTimelineResponse::class, $headers);
    }

    /**
     * @param GetGlobalTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getGlobalTimeline(GetGlobalTimelineRequest|array $request, array $headers = []): GetGlobalTimelineResponse
    {
        return $this->callUnary('GetGlobalTimeline', $request, GetGlobalTimelineRequest::class, GetGlobalTimelineResponse::class, $headers);
    }

    /**
     * @param GetUserTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUserTimeline(GetUserTimelineRequest|array $request, array $headers = []): GetUserTimelineResponse
    {
        return $this->callUnary('GetUserTimeline', $request, GetUserTimelineRequest::class, GetUserTimelineResponse::class, $headers);
    }

    /**
     * @param GetHashtagTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getHashtagTimeline(GetHashtagTimelineRequest|array $request, array $headers = []): GetHashtagTimelineResponse
    {
        return $this->callUnary('GetHashtagTimeline', $request, GetHashtagTimelineRequest::class, GetHashtagTimelineResponse::class, $headers);
    }

    /**
     * @param GetMentionsTimelineRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMentionsTimeline(GetMentionsTimelineRequest|array $request, array $headers = []): GetMentionsTimelineResponse
    {
        return $this->callUnary('GetMentionsTimeline', $request, GetMentionsTimelineRequest::class, GetMentionsTimelineResponse::class, $headers);
    }

    /**
     * @param ListTrendingHashtagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrendingHashtags(ListTrendingHashtagsRequest|array $request, array $headers = []): ListTrendingHashtagsResponse
    {
        return $this->callUnary('ListTrendingHashtags', $request, ListTrendingHashtagsRequest::class, ListTrendingHashtagsResponse::class, $headers);
    }

    /**
     * @param ListTrendingNotesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTrendingNotes(ListTrendingNotesRequest|array $request, array $headers = []): ListTrendingNotesResponse
    {
        return $this->callUnary('ListTrendingNotes', $request, ListTrendingNotesRequest::class, ListTrendingNotesResponse::class, $headers);
    }

    /**
     * @param SearchHashtagsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchHashtags(SearchHashtagsRequest|array $request, array $headers = []): SearchHashtagsResponse
    {
        return $this->callUnary('SearchHashtags', $request, SearchHashtagsRequest::class, SearchHashtagsResponse::class, $headers);
    }
}
