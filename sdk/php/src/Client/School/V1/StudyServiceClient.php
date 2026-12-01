<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\CheerStudyRequest;
use Tokuly\Sdk\Generated\School\V1\CheerStudyResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\GetCurrentStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\GetCurrentStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\GetStudyHeatmapRequest;
use Tokuly\Sdk\Generated\School\V1\GetStudyHeatmapResponse;
use Tokuly\Sdk\Generated\School\V1\GetStudyProgressRequest;
use Tokuly\Sdk\Generated\School\V1\GetStudyProgressResponse;
use Tokuly\Sdk\Generated\School\V1\GetStudyRankingRequest;
use Tokuly\Sdk\Generated\School\V1\GetStudyRankingResponse;
use Tokuly\Sdk\Generated\School\V1\GetStudySummaryRequest;
use Tokuly\Sdk\Generated\School\V1\GetStudySummaryResponse;
use Tokuly\Sdk\Generated\School\V1\HeartbeatStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\HeartbeatStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\ListStudyCheersRequest;
use Tokuly\Sdk\Generated\School\V1\ListStudyCheersResponse;
use Tokuly\Sdk\Generated\School\V1\ListStudySessionsRequest;
use Tokuly\Sdk\Generated\School\V1\ListStudySessionsResponse;
use Tokuly\Sdk\Generated\School\V1\ListStudyingFriendsRequest;
use Tokuly\Sdk\Generated\School\V1\ListStudyingFriendsResponse;
use Tokuly\Sdk\Generated\School\V1\LogStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\LogStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\PauseStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\PauseStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\ResumeStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\ResumeStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\SkipStudyPhaseRequest;
use Tokuly\Sdk\Generated\School\V1\SkipStudyPhaseResponse;
use Tokuly\Sdk\Generated\School\V1\StartStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\StartStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\StopStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\StopStudySessionResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateStudySessionRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateStudySessionResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.StudyService`.
 */
final class StudyServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.StudyService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'StartStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/StartStudySession', 'request' => StartStudySessionRequest::class, 'response' => StartStudySessionResponse::class],
        'PauseStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/PauseStudySession', 'request' => PauseStudySessionRequest::class, 'response' => PauseStudySessionResponse::class],
        'ResumeStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/ResumeStudySession', 'request' => ResumeStudySessionRequest::class, 'response' => ResumeStudySessionResponse::class],
        'StopStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/StopStudySession', 'request' => StopStudySessionRequest::class, 'response' => StopStudySessionResponse::class],
        'HeartbeatStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/HeartbeatStudySession', 'request' => HeartbeatStudySessionRequest::class, 'response' => HeartbeatStudySessionResponse::class],
        'SkipStudyPhase' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/SkipStudyPhase', 'request' => SkipStudyPhaseRequest::class, 'response' => SkipStudyPhaseResponse::class],
        'GetCurrentStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/GetCurrentStudySession', 'request' => GetCurrentStudySessionRequest::class, 'response' => GetCurrentStudySessionResponse::class],
        'LogStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/LogStudySession', 'request' => LogStudySessionRequest::class, 'response' => LogStudySessionResponse::class],
        'UpdateStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/UpdateStudySession', 'request' => UpdateStudySessionRequest::class, 'response' => UpdateStudySessionResponse::class],
        'DeleteStudySession' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/DeleteStudySession', 'request' => DeleteStudySessionRequest::class, 'response' => DeleteStudySessionResponse::class],
        'ListStudySessions' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/ListStudySessions', 'request' => ListStudySessionsRequest::class, 'response' => ListStudySessionsResponse::class],
        'GetStudySummary' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/GetStudySummary', 'request' => GetStudySummaryRequest::class, 'response' => GetStudySummaryResponse::class],
        'GetStudyProgress' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/GetStudyProgress', 'request' => GetStudyProgressRequest::class, 'response' => GetStudyProgressResponse::class],
        'GetStudyHeatmap' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/GetStudyHeatmap', 'request' => GetStudyHeatmapRequest::class, 'response' => GetStudyHeatmapResponse::class],
        'ListStudyingFriends' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/ListStudyingFriends', 'request' => ListStudyingFriendsRequest::class, 'response' => ListStudyingFriendsResponse::class],
        'GetStudyRanking' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/GetStudyRanking', 'request' => GetStudyRankingRequest::class, 'response' => GetStudyRankingResponse::class],
        'CheerStudy' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/CheerStudy', 'request' => CheerStudyRequest::class, 'response' => CheerStudyResponse::class],
        'ListStudyCheers' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyService/ListStudyCheers', 'request' => ListStudyCheersRequest::class, 'response' => ListStudyCheersResponse::class],
    ];

    /**
     * @param StartStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startStudySession(StartStudySessionRequest|array $request, array $headers = []): StartStudySessionResponse
    {
        return $this->callUnary('StartStudySession', $request, StartStudySessionRequest::class, StartStudySessionResponse::class, $headers);
    }

    /**
     * @param PauseStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pauseStudySession(PauseStudySessionRequest|array $request, array $headers = []): PauseStudySessionResponse
    {
        return $this->callUnary('PauseStudySession', $request, PauseStudySessionRequest::class, PauseStudySessionResponse::class, $headers);
    }

    /**
     * @param ResumeStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resumeStudySession(ResumeStudySessionRequest|array $request, array $headers = []): ResumeStudySessionResponse
    {
        return $this->callUnary('ResumeStudySession', $request, ResumeStudySessionRequest::class, ResumeStudySessionResponse::class, $headers);
    }

    /**
     * @param StopStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function stopStudySession(StopStudySessionRequest|array $request, array $headers = []): StopStudySessionResponse
    {
        return $this->callUnary('StopStudySession', $request, StopStudySessionRequest::class, StopStudySessionResponse::class, $headers);
    }

    /**
     * @param HeartbeatStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function heartbeatStudySession(HeartbeatStudySessionRequest|array $request, array $headers = []): HeartbeatStudySessionResponse
    {
        return $this->callUnary('HeartbeatStudySession', $request, HeartbeatStudySessionRequest::class, HeartbeatStudySessionResponse::class, $headers);
    }

    /**
     * @param SkipStudyPhaseRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function skipStudyPhase(SkipStudyPhaseRequest|array $request, array $headers = []): SkipStudyPhaseResponse
    {
        return $this->callUnary('SkipStudyPhase', $request, SkipStudyPhaseRequest::class, SkipStudyPhaseResponse::class, $headers);
    }

    /**
     * @param GetCurrentStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCurrentStudySession(GetCurrentStudySessionRequest|array $request, array $headers = []): GetCurrentStudySessionResponse
    {
        return $this->callUnary('GetCurrentStudySession', $request, GetCurrentStudySessionRequest::class, GetCurrentStudySessionResponse::class, $headers);
    }

    /**
     * @param LogStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function logStudySession(LogStudySessionRequest|array $request, array $headers = []): LogStudySessionResponse
    {
        return $this->callUnary('LogStudySession', $request, LogStudySessionRequest::class, LogStudySessionResponse::class, $headers);
    }

    /**
     * @param UpdateStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateStudySession(UpdateStudySessionRequest|array $request, array $headers = []): UpdateStudySessionResponse
    {
        return $this->callUnary('UpdateStudySession', $request, UpdateStudySessionRequest::class, UpdateStudySessionResponse::class, $headers);
    }

    /**
     * @param DeleteStudySessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteStudySession(DeleteStudySessionRequest|array $request, array $headers = []): DeleteStudySessionResponse
    {
        return $this->callUnary('DeleteStudySession', $request, DeleteStudySessionRequest::class, DeleteStudySessionResponse::class, $headers);
    }

    /**
     * @param ListStudySessionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStudySessions(ListStudySessionsRequest|array $request, array $headers = []): ListStudySessionsResponse
    {
        return $this->callUnary('ListStudySessions', $request, ListStudySessionsRequest::class, ListStudySessionsResponse::class, $headers);
    }

    /**
     * @param GetStudySummaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStudySummary(GetStudySummaryRequest|array $request, array $headers = []): GetStudySummaryResponse
    {
        return $this->callUnary('GetStudySummary', $request, GetStudySummaryRequest::class, GetStudySummaryResponse::class, $headers);
    }

    /**
     * @param GetStudyProgressRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStudyProgress(GetStudyProgressRequest|array $request, array $headers = []): GetStudyProgressResponse
    {
        return $this->callUnary('GetStudyProgress', $request, GetStudyProgressRequest::class, GetStudyProgressResponse::class, $headers);
    }

    /**
     * @param GetStudyHeatmapRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStudyHeatmap(GetStudyHeatmapRequest|array $request, array $headers = []): GetStudyHeatmapResponse
    {
        return $this->callUnary('GetStudyHeatmap', $request, GetStudyHeatmapRequest::class, GetStudyHeatmapResponse::class, $headers);
    }

    /**
     * @param ListStudyingFriendsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStudyingFriends(ListStudyingFriendsRequest|array $request, array $headers = []): ListStudyingFriendsResponse
    {
        return $this->callUnary('ListStudyingFriends', $request, ListStudyingFriendsRequest::class, ListStudyingFriendsResponse::class, $headers);
    }

    /**
     * @param GetStudyRankingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStudyRanking(GetStudyRankingRequest|array $request, array $headers = []): GetStudyRankingResponse
    {
        return $this->callUnary('GetStudyRanking', $request, GetStudyRankingRequest::class, GetStudyRankingResponse::class, $headers);
    }

    /**
     * @param CheerStudyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cheerStudy(CheerStudyRequest|array $request, array $headers = []): CheerStudyResponse
    {
        return $this->callUnary('CheerStudy', $request, CheerStudyRequest::class, CheerStudyResponse::class, $headers);
    }

    /**
     * @param ListStudyCheersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStudyCheers(ListStudyCheersRequest|array $request, array $headers = []): ListStudyCheersResponse
    {
        return $this->callUnary('ListStudyCheers', $request, ListStudyCheersRequest::class, ListStudyCheersResponse::class, $headers);
    }
}
