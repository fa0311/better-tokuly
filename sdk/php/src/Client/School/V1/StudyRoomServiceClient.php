<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\School\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\School\V1\CloseStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\CloseStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\ControlStudyRoomTimerRequest;
use Tokuly\Sdk\Generated\School\V1\ControlStudyRoomTimerResponse;
use Tokuly\Sdk\Generated\School\V1\CreateStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\CreateStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\GetStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\GetStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\InviteToStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\InviteToStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\JoinStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\JoinStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\LeaveStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\LeaveStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\ListStudyRoomsRequest;
use Tokuly\Sdk\Generated\School\V1\ListStudyRoomsResponse;
use Tokuly\Sdk\Generated\School\V1\RemoveStudyRoomMemberRequest;
use Tokuly\Sdk\Generated\School\V1\RemoveStudyRoomMemberResponse;
use Tokuly\Sdk\Generated\School\V1\SendStudyRoomReactionRequest;
use Tokuly\Sdk\Generated\School\V1\SendStudyRoomReactionResponse;
use Tokuly\Sdk\Generated\School\V1\SetStudyRoomSubjectRequest;
use Tokuly\Sdk\Generated\School\V1\SetStudyRoomSubjectResponse;
use Tokuly\Sdk\Generated\School\V1\UninviteFromStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\UninviteFromStudyRoomResponse;
use Tokuly\Sdk\Generated\School\V1\UpdateStudyRoomRequest;
use Tokuly\Sdk\Generated\School\V1\UpdateStudyRoomResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.school.v1.StudyRoomService`.
 */
final class StudyRoomServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.school.v1.StudyRoomService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/CreateStudyRoom', 'request' => CreateStudyRoomRequest::class, 'response' => CreateStudyRoomResponse::class],
        'GetStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/GetStudyRoom', 'request' => GetStudyRoomRequest::class, 'response' => GetStudyRoomResponse::class],
        'UpdateStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/UpdateStudyRoom', 'request' => UpdateStudyRoomRequest::class, 'response' => UpdateStudyRoomResponse::class],
        'CloseStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/CloseStudyRoom', 'request' => CloseStudyRoomRequest::class, 'response' => CloseStudyRoomResponse::class],
        'ListStudyRooms' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/ListStudyRooms', 'request' => ListStudyRoomsRequest::class, 'response' => ListStudyRoomsResponse::class],
        'JoinStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/JoinStudyRoom', 'request' => JoinStudyRoomRequest::class, 'response' => JoinStudyRoomResponse::class],
        'LeaveStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/LeaveStudyRoom', 'request' => LeaveStudyRoomRequest::class, 'response' => LeaveStudyRoomResponse::class],
        'SetStudyRoomSubject' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/SetStudyRoomSubject', 'request' => SetStudyRoomSubjectRequest::class, 'response' => SetStudyRoomSubjectResponse::class],
        'ControlStudyRoomTimer' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer', 'request' => ControlStudyRoomTimerRequest::class, 'response' => ControlStudyRoomTimerResponse::class],
        'SendStudyRoomReaction' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/SendStudyRoomReaction', 'request' => SendStudyRoomReactionRequest::class, 'response' => SendStudyRoomReactionResponse::class],
        'InviteToStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/InviteToStudyRoom', 'request' => InviteToStudyRoomRequest::class, 'response' => InviteToStudyRoomResponse::class],
        'UninviteFromStudyRoom' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom', 'request' => UninviteFromStudyRoomRequest::class, 'response' => UninviteFromStudyRoomResponse::class],
        'RemoveStudyRoomMember' => ['kind' => 'unary', 'path' => '/tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember', 'request' => RemoveStudyRoomMemberRequest::class, 'response' => RemoveStudyRoomMemberResponse::class],
    ];

    /**
     * @param CreateStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createStudyRoom(CreateStudyRoomRequest|array $request, array $headers = []): CreateStudyRoomResponse
    {
        return $this->callUnary('CreateStudyRoom', $request, CreateStudyRoomRequest::class, CreateStudyRoomResponse::class, $headers);
    }

    /**
     * @param GetStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getStudyRoom(GetStudyRoomRequest|array $request, array $headers = []): GetStudyRoomResponse
    {
        return $this->callUnary('GetStudyRoom', $request, GetStudyRoomRequest::class, GetStudyRoomResponse::class, $headers);
    }

    /**
     * @param UpdateStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateStudyRoom(UpdateStudyRoomRequest|array $request, array $headers = []): UpdateStudyRoomResponse
    {
        return $this->callUnary('UpdateStudyRoom', $request, UpdateStudyRoomRequest::class, UpdateStudyRoomResponse::class, $headers);
    }

    /**
     * @param CloseStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function closeStudyRoom(CloseStudyRoomRequest|array $request, array $headers = []): CloseStudyRoomResponse
    {
        return $this->callUnary('CloseStudyRoom', $request, CloseStudyRoomRequest::class, CloseStudyRoomResponse::class, $headers);
    }

    /**
     * @param ListStudyRoomsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listStudyRooms(ListStudyRoomsRequest|array $request, array $headers = []): ListStudyRoomsResponse
    {
        return $this->callUnary('ListStudyRooms', $request, ListStudyRoomsRequest::class, ListStudyRoomsResponse::class, $headers);
    }

    /**
     * @param JoinStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function joinStudyRoom(JoinStudyRoomRequest|array $request, array $headers = []): JoinStudyRoomResponse
    {
        return $this->callUnary('JoinStudyRoom', $request, JoinStudyRoomRequest::class, JoinStudyRoomResponse::class, $headers);
    }

    /**
     * @param LeaveStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leaveStudyRoom(LeaveStudyRoomRequest|array $request, array $headers = []): LeaveStudyRoomResponse
    {
        return $this->callUnary('LeaveStudyRoom', $request, LeaveStudyRoomRequest::class, LeaveStudyRoomResponse::class, $headers);
    }

    /**
     * @param SetStudyRoomSubjectRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setStudyRoomSubject(SetStudyRoomSubjectRequest|array $request, array $headers = []): SetStudyRoomSubjectResponse
    {
        return $this->callUnary('SetStudyRoomSubject', $request, SetStudyRoomSubjectRequest::class, SetStudyRoomSubjectResponse::class, $headers);
    }

    /**
     * @param ControlStudyRoomTimerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function controlStudyRoomTimer(ControlStudyRoomTimerRequest|array $request, array $headers = []): ControlStudyRoomTimerResponse
    {
        return $this->callUnary('ControlStudyRoomTimer', $request, ControlStudyRoomTimerRequest::class, ControlStudyRoomTimerResponse::class, $headers);
    }

    /**
     * @param SendStudyRoomReactionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function sendStudyRoomReaction(SendStudyRoomReactionRequest|array $request, array $headers = []): SendStudyRoomReactionResponse
    {
        return $this->callUnary('SendStudyRoomReaction', $request, SendStudyRoomReactionRequest::class, SendStudyRoomReactionResponse::class, $headers);
    }

    /**
     * @param InviteToStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToStudyRoom(InviteToStudyRoomRequest|array $request, array $headers = []): InviteToStudyRoomResponse
    {
        return $this->callUnary('InviteToStudyRoom', $request, InviteToStudyRoomRequest::class, InviteToStudyRoomResponse::class, $headers);
    }

    /**
     * @param UninviteFromStudyRoomRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function uninviteFromStudyRoom(UninviteFromStudyRoomRequest|array $request, array $headers = []): UninviteFromStudyRoomResponse
    {
        return $this->callUnary('UninviteFromStudyRoom', $request, UninviteFromStudyRoomRequest::class, UninviteFromStudyRoomResponse::class, $headers);
    }

    /**
     * @param RemoveStudyRoomMemberRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeStudyRoomMember(RemoveStudyRoomMemberRequest|array $request, array $headers = []): RemoveStudyRoomMemberResponse
    {
        return $this->callUnary('RemoveStudyRoomMember', $request, RemoveStudyRoomMemberRequest::class, RemoveStudyRoomMemberResponse::class, $headers);
    }
}
