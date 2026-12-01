<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\CreateAssignmentRequest;
use Tokuly\Sdk\Generated\School\V1\CreateAssignmentResponse;
use Tokuly\Sdk\Generated\School\V1\DeleteAssignmentRequest;
use Tokuly\Sdk\Generated\School\V1\DeleteAssignmentResponse;
use Tokuly\Sdk\Generated\School\V1\ListAssignmentsRequest;
use Tokuly\Sdk\Generated\School\V1\ListAssignmentsResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateAssignmentRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateAssignmentResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.AssignmentService`.
 */
final class AssignmentServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.AssignmentService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListAssignments' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.AssignmentService/ListAssignments', 'request' => ListAssignmentsRequest::class, 'response' => ListAssignmentsResponse::class],
        'CreateAssignment' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.AssignmentService/CreateAssignment', 'request' => CreateAssignmentRequest::class, 'response' => CreateAssignmentResponse::class],
        'UpdateAssignment' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.AssignmentService/UpdateAssignment', 'request' => UpdateAssignmentRequest::class, 'response' => UpdateAssignmentResponse::class],
        'DeleteAssignment' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.AssignmentService/DeleteAssignment', 'request' => DeleteAssignmentRequest::class, 'response' => DeleteAssignmentResponse::class],
    ];

    /**
     * @param ListAssignmentsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAssignments(ListAssignmentsRequest|array $request, array $headers = []): ListAssignmentsResponse
    {
        return $this->callUnary('ListAssignments', $request, ListAssignmentsRequest::class, ListAssignmentsResponse::class, $headers);
    }

    /**
     * @param CreateAssignmentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createAssignment(CreateAssignmentRequest|array $request, array $headers = []): CreateAssignmentResponse
    {
        return $this->callUnary('CreateAssignment', $request, CreateAssignmentRequest::class, CreateAssignmentResponse::class, $headers);
    }

    /**
     * @param UpdateAssignmentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAssignment(UpdateAssignmentRequest|array $request, array $headers = []): UpdateAssignmentResponse
    {
        return $this->callUnary('UpdateAssignment', $request, UpdateAssignmentRequest::class, UpdateAssignmentResponse::class, $headers);
    }

    /**
     * @param DeleteAssignmentRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteAssignment(DeleteAssignmentRequest|array $request, array $headers = []): DeleteAssignmentResponse
    {
        return $this->callUnary('DeleteAssignment', $request, DeleteAssignmentRequest::class, DeleteAssignmentResponse::class, $headers);
    }
}
