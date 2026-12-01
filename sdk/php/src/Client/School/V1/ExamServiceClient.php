<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\CreateExamRequest;
use Tokuly\Sdk\Generated\School\V1\CreateExamResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteExamRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteExamResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteExamSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteExamSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\GetExamRequest;
use Tokuly\Sdk\Generated\School\V1\GetExamResponse;
use Tokuly\Sdk\Generated\School\V1\ListExamsRequest;
use Tokuly\Sdk\Generated\School\V1\ListExamsResponse;
use Tokuly\Sdk\Generated\School\V1\PutExamSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\PutExamSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\SetExamResultRequest;
use Tokuly\Sdk\Generated\School\V1\SetExamResultResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateExamRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateExamResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.ExamService`.
 */
final class ExamServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.ExamService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListExams' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/ListExams', 'request' => ListExamsRequest::class, 'response' => ListExamsResponse::class],
        'GetExam' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/GetExam', 'request' => GetExamRequest::class, 'response' => GetExamResponse::class],
        'CreateExam' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/CreateExam', 'request' => CreateExamRequest::class, 'response' => CreateExamResponse::class],
        'UpdateExam' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/UpdateExam', 'request' => UpdateExamRequest::class, 'response' => UpdateExamResponse::class],
        'DeleteExam' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/DeleteExam', 'request' => DeleteExamRequest::class, 'response' => DeleteExamResponse::class],
        'PutExamSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/PutExamSubject', 'request' => PutExamSubjectRequest::class, 'response' => PutExamSubjectResponse::class],
        'DeleteExamSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/DeleteExamSubject', 'request' => DeleteExamSubjectRequest::class, 'response' => DeleteExamSubjectResponse::class],
        'SetExamResult' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.ExamService/SetExamResult', 'request' => SetExamResultRequest::class, 'response' => SetExamResultResponse::class],
    ];

    /**
     * @param ListExamsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listExams(ListExamsRequest|array $request, array $headers = []): ListExamsResponse
    {
        return $this->callUnary('ListExams', $request, ListExamsRequest::class, ListExamsResponse::class, $headers);
    }

    /**
     * @param GetExamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getExam(GetExamRequest|array $request, array $headers = []): GetExamResponse
    {
        return $this->callUnary('GetExam', $request, GetExamRequest::class, GetExamResponse::class, $headers);
    }

    /**
     * @param CreateExamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createExam(CreateExamRequest|array $request, array $headers = []): CreateExamResponse
    {
        return $this->callUnary('CreateExam', $request, CreateExamRequest::class, CreateExamResponse::class, $headers);
    }

    /**
     * @param UpdateExamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateExam(UpdateExamRequest|array $request, array $headers = []): UpdateExamResponse
    {
        return $this->callUnary('UpdateExam', $request, UpdateExamRequest::class, UpdateExamResponse::class, $headers);
    }

    /**
     * @param DeleteExamRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteExam(DeleteExamRequest|array $request, array $headers = []): DeleteExamResponse
    {
        return $this->callUnary('DeleteExam', $request, DeleteExamRequest::class, DeleteExamResponse::class, $headers);
    }

    /**
     * @param PutExamSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function putExamSubject(PutExamSubjectRequest|array $request, array $headers = []): PutExamSubjectResponse
    {
        return $this->callUnary('PutExamSubject', $request, PutExamSubjectRequest::class, PutExamSubjectResponse::class, $headers);
    }

    /**
     * @param DeleteExamSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteExamSubject(DeleteExamSubjectRequest|array $request, array $headers = []): DeleteExamSubjectResponse
    {
        return $this->callUnary('DeleteExamSubject', $request, DeleteExamSubjectRequest::class, DeleteExamSubjectResponse::class, $headers);
    }

    /**
     * @param SetExamResultRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setExamResult(SetExamResultRequest|array $request, array $headers = []): SetExamResultResponse
    {
        return $this->callUnary('SetExamResult', $request, SetExamResultRequest::class, SetExamResultResponse::class, $headers);
    }
}
