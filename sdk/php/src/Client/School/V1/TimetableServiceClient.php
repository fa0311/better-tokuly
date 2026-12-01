<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\CopyFriendTimetableRequest;
use Tokuly\Sdk\Generated\School\V1\CopyFriendTimetableResponse;
use Tokuly\Sdk\Generated\School\V1\CreateDayOverrideRequest;
use Tokuly\Sdk\Generated\School\V1\CreateDayOverrideResponse;
use Tokuly\Sdk\Generated\School\V1\CreateSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\CreateSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\CreateTermRequest;
use Tokuly\Sdk\Generated\School\V1\CreateTermResponse;
use Tokuly\Sdk\Generated\School\V1\CreateTimetableChangeRequest;
use Tokuly\Sdk\Generated\School\V1\CreateTimetableChangeResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteDayOverrideRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteDayOverrideResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteTermRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteTermResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteTimetableChangeRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteTimetableChangeResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteTimetableEntriesRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteTimetableEntriesResponse;
use Tokuly\Sdk\Generated\School\V1\FindCommonFreePeriodsRequest;
use Tokuly\Sdk\Generated\School\V1\FindCommonFreePeriodsResponse;
use Tokuly\Sdk\Generated\School\V1\GetDayRequest;
use Tokuly\Sdk\Generated\School\V1\GetDayResponse;
use Tokuly\Sdk\Generated\School\V1\GetFriendTimetableRequest;
use Tokuly\Sdk\Generated\School\V1\GetFriendTimetableResponse;
use Tokuly\Sdk\Generated\School\V1\GetNowRequest;
use Tokuly\Sdk\Generated\School\V1\GetNowResponse;
use Tokuly\Sdk\Generated\School\V1\GetTermRequest;
use Tokuly\Sdk\Generated\School\V1\GetTermResponse;
use Tokuly\Sdk\Generated\School\V1\ListDaysRequest;
use Tokuly\Sdk\Generated\School\V1\ListDaysResponse;
use Tokuly\Sdk\Generated\School\V1\ListFriendTimetablesRequest;
use Tokuly\Sdk\Generated\School\V1\ListFriendTimetablesResponse;
use Tokuly\Sdk\Generated\School\V1\ListLayoutPresetsRequest;
use Tokuly\Sdk\Generated\School\V1\ListLayoutPresetsResponse;
use Tokuly\Sdk\Generated\School\V1\ListSubjectsRequest;
use Tokuly\Sdk\Generated\School\V1\ListSubjectsResponse;
use Tokuly\Sdk\Generated\School\V1\ListTermsRequest;
use Tokuly\Sdk\Generated\School\V1\ListTermsResponse;
use Tokuly\Sdk\Generated\School\V1\PutTimetableEntriesRequest;
use Tokuly\Sdk\Generated\School\V1\PutTimetableEntriesResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateTermRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateTermResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.TimetableService`.
 */
final class TimetableServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.TimetableService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListLayoutPresets' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/ListLayoutPresets', 'request' => ListLayoutPresetsRequest::class, 'response' => ListLayoutPresetsResponse::class],
        'ListSubjects' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/ListSubjects', 'request' => ListSubjectsRequest::class, 'response' => ListSubjectsResponse::class],
        'CreateSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/CreateSubject', 'request' => CreateSubjectRequest::class, 'response' => CreateSubjectResponse::class],
        'UpdateSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/UpdateSubject', 'request' => UpdateSubjectRequest::class, 'response' => UpdateSubjectResponse::class],
        'DeleteSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/DeleteSubject', 'request' => DeleteSubjectRequest::class, 'response' => DeleteSubjectResponse::class],
        'ListTerms' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/ListTerms', 'request' => ListTermsRequest::class, 'response' => ListTermsResponse::class],
        'GetTerm' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/GetTerm', 'request' => GetTermRequest::class, 'response' => GetTermResponse::class],
        'CreateTerm' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/CreateTerm', 'request' => CreateTermRequest::class, 'response' => CreateTermResponse::class],
        'UpdateTerm' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/UpdateTerm', 'request' => UpdateTermRequest::class, 'response' => UpdateTermResponse::class],
        'DeleteTerm' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/DeleteTerm', 'request' => DeleteTermRequest::class, 'response' => DeleteTermResponse::class],
        'PutTimetableEntries' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/PutTimetableEntries', 'request' => PutTimetableEntriesRequest::class, 'response' => PutTimetableEntriesResponse::class],
        'DeleteTimetableEntries' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/DeleteTimetableEntries', 'request' => DeleteTimetableEntriesRequest::class, 'response' => DeleteTimetableEntriesResponse::class],
        'CreateTimetableChange' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/CreateTimetableChange', 'request' => CreateTimetableChangeRequest::class, 'response' => CreateTimetableChangeResponse::class],
        'DeleteTimetableChange' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/DeleteTimetableChange', 'request' => DeleteTimetableChangeRequest::class, 'response' => DeleteTimetableChangeResponse::class],
        'CreateDayOverride' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/CreateDayOverride', 'request' => CreateDayOverrideRequest::class, 'response' => CreateDayOverrideResponse::class],
        'DeleteDayOverride' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/DeleteDayOverride', 'request' => DeleteDayOverrideRequest::class, 'response' => DeleteDayOverrideResponse::class],
        'GetDay' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/GetDay', 'request' => GetDayRequest::class, 'response' => GetDayResponse::class],
        'ListDays' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/ListDays', 'request' => ListDaysRequest::class, 'response' => ListDaysResponse::class],
        'GetNow' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/GetNow', 'request' => GetNowRequest::class, 'response' => GetNowResponse::class],
        'ListFriendTimetables' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/ListFriendTimetables', 'request' => ListFriendTimetablesRequest::class, 'response' => ListFriendTimetablesResponse::class],
        'GetFriendTimetable' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/GetFriendTimetable', 'request' => GetFriendTimetableRequest::class, 'response' => GetFriendTimetableResponse::class],
        'CopyFriendTimetable' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/CopyFriendTimetable', 'request' => CopyFriendTimetableRequest::class, 'response' => CopyFriendTimetableResponse::class],
        'FindCommonFreePeriods' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.TimetableService/FindCommonFreePeriods', 'request' => FindCommonFreePeriodsRequest::class, 'response' => FindCommonFreePeriodsResponse::class],
    ];

    /**
     * @param ListLayoutPresetsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listLayoutPresets(ListLayoutPresetsRequest|array $request, array $headers = []): ListLayoutPresetsResponse
    {
        return $this->callUnary('ListLayoutPresets', $request, ListLayoutPresetsRequest::class, ListLayoutPresetsResponse::class, $headers);
    }

    /**
     * @param ListSubjectsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSubjects(ListSubjectsRequest|array $request, array $headers = []): ListSubjectsResponse
    {
        return $this->callUnary('ListSubjects', $request, ListSubjectsRequest::class, ListSubjectsResponse::class, $headers);
    }

    /**
     * @param CreateSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createSubject(CreateSubjectRequest|array $request, array $headers = []): CreateSubjectResponse
    {
        return $this->callUnary('CreateSubject', $request, CreateSubjectRequest::class, CreateSubjectResponse::class, $headers);
    }

    /**
     * @param UpdateSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSubject(UpdateSubjectRequest|array $request, array $headers = []): UpdateSubjectResponse
    {
        return $this->callUnary('UpdateSubject', $request, UpdateSubjectRequest::class, UpdateSubjectResponse::class, $headers);
    }

    /**
     * @param DeleteSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteSubject(DeleteSubjectRequest|array $request, array $headers = []): DeleteSubjectResponse
    {
        return $this->callUnary('DeleteSubject', $request, DeleteSubjectRequest::class, DeleteSubjectResponse::class, $headers);
    }

    /**
     * @param ListTermsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listTerms(ListTermsRequest|array $request, array $headers = []): ListTermsResponse
    {
        return $this->callUnary('ListTerms', $request, ListTermsRequest::class, ListTermsResponse::class, $headers);
    }

    /**
     * @param GetTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getTerm(GetTermRequest|array $request, array $headers = []): GetTermResponse
    {
        return $this->callUnary('GetTerm', $request, GetTermRequest::class, GetTermResponse::class, $headers);
    }

    /**
     * @param CreateTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createTerm(CreateTermRequest|array $request, array $headers = []): CreateTermResponse
    {
        return $this->callUnary('CreateTerm', $request, CreateTermRequest::class, CreateTermResponse::class, $headers);
    }

    /**
     * @param UpdateTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateTerm(UpdateTermRequest|array $request, array $headers = []): UpdateTermResponse
    {
        return $this->callUnary('UpdateTerm', $request, UpdateTermRequest::class, UpdateTermResponse::class, $headers);
    }

    /**
     * @param DeleteTermRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteTerm(DeleteTermRequest|array $request, array $headers = []): DeleteTermResponse
    {
        return $this->callUnary('DeleteTerm', $request, DeleteTermRequest::class, DeleteTermResponse::class, $headers);
    }

    /**
     * @param PutTimetableEntriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function putTimetableEntries(PutTimetableEntriesRequest|array $request, array $headers = []): PutTimetableEntriesResponse
    {
        return $this->callUnary('PutTimetableEntries', $request, PutTimetableEntriesRequest::class, PutTimetableEntriesResponse::class, $headers);
    }

    /**
     * @param DeleteTimetableEntriesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteTimetableEntries(DeleteTimetableEntriesRequest|array $request, array $headers = []): DeleteTimetableEntriesResponse
    {
        return $this->callUnary('DeleteTimetableEntries', $request, DeleteTimetableEntriesRequest::class, DeleteTimetableEntriesResponse::class, $headers);
    }

    /**
     * @param CreateTimetableChangeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createTimetableChange(CreateTimetableChangeRequest|array $request, array $headers = []): CreateTimetableChangeResponse
    {
        return $this->callUnary('CreateTimetableChange', $request, CreateTimetableChangeRequest::class, CreateTimetableChangeResponse::class, $headers);
    }

    /**
     * @param DeleteTimetableChangeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteTimetableChange(DeleteTimetableChangeRequest|array $request, array $headers = []): DeleteTimetableChangeResponse
    {
        return $this->callUnary('DeleteTimetableChange', $request, DeleteTimetableChangeRequest::class, DeleteTimetableChangeResponse::class, $headers);
    }

    /**
     * @param CreateDayOverrideRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createDayOverride(CreateDayOverrideRequest|array $request, array $headers = []): CreateDayOverrideResponse
    {
        return $this->callUnary('CreateDayOverride', $request, CreateDayOverrideRequest::class, CreateDayOverrideResponse::class, $headers);
    }

    /**
     * @param DeleteDayOverrideRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteDayOverride(DeleteDayOverrideRequest|array $request, array $headers = []): DeleteDayOverrideResponse
    {
        return $this->callUnary('DeleteDayOverride', $request, DeleteDayOverrideRequest::class, DeleteDayOverrideResponse::class, $headers);
    }

    /**
     * @param GetDayRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getDay(GetDayRequest|array $request, array $headers = []): GetDayResponse
    {
        return $this->callUnary('GetDay', $request, GetDayRequest::class, GetDayResponse::class, $headers);
    }

    /**
     * @param ListDaysRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listDays(ListDaysRequest|array $request, array $headers = []): ListDaysResponse
    {
        return $this->callUnary('ListDays', $request, ListDaysRequest::class, ListDaysResponse::class, $headers);
    }

    /**
     * @param GetNowRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getNow(GetNowRequest|array $request, array $headers = []): GetNowResponse
    {
        return $this->callUnary('GetNow', $request, GetNowRequest::class, GetNowResponse::class, $headers);
    }

    /**
     * @param ListFriendTimetablesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listFriendTimetables(ListFriendTimetablesRequest|array $request, array $headers = []): ListFriendTimetablesResponse
    {
        return $this->callUnary('ListFriendTimetables', $request, ListFriendTimetablesRequest::class, ListFriendTimetablesResponse::class, $headers);
    }

    /**
     * @param GetFriendTimetableRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFriendTimetable(GetFriendTimetableRequest|array $request, array $headers = []): GetFriendTimetableResponse
    {
        return $this->callUnary('GetFriendTimetable', $request, GetFriendTimetableRequest::class, GetFriendTimetableResponse::class, $headers);
    }

    /**
     * @param CopyFriendTimetableRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function copyFriendTimetable(CopyFriendTimetableRequest|array $request, array $headers = []): CopyFriendTimetableResponse
    {
        return $this->callUnary('CopyFriendTimetable', $request, CopyFriendTimetableRequest::class, CopyFriendTimetableResponse::class, $headers);
    }

    /**
     * @param FindCommonFreePeriodsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function findCommonFreePeriods(FindCommonFreePeriodsRequest|array $request, array $headers = []): FindCommonFreePeriodsResponse
    {
        return $this->callUnary('FindCommonFreePeriods', $request, FindCommonFreePeriodsRequest::class, FindCommonFreePeriodsResponse::class, $headers);
    }
}
