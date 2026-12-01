<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Community\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Community\V1\CancelEventRequest;
use Tokuly\Sdk\Generated\Community\V1\CancelEventResponse;
use Tokuly\Sdk\Generated\Community\V1\CheckInAttendeeRequest;
use Tokuly\Sdk\Generated\Community\V1\CheckInAttendeeResponse;
use Tokuly\Sdk\Generated\Community\V1\CheckInRequest;
use Tokuly\Sdk\Generated\Community\V1\CheckInResponse;
use Tokuly\Sdk\Generated\Community\V1\CreateEventRequest;
use Tokuly\Sdk\Generated\Community\V1\CreateEventResponse;
use Tokuly\Sdk\Generated\Community\V1\DeleteEventRequest;
use Tokuly\Sdk\Generated\Community\V1\DeleteEventResponse;
use Tokuly\Sdk\Generated\Community\V1\GetCheckInCodeRequest;
use Tokuly\Sdk\Generated\Community\V1\GetCheckInCodeResponse;
use Tokuly\Sdk\Generated\Community\V1\GetEventRequest;
use Tokuly\Sdk\Generated\Community\V1\GetEventResponse;
use Tokuly\Sdk\Generated\Community\V1\ListAttendeesRequest;
use Tokuly\Sdk\Generated\Community\V1\ListAttendeesResponse;
use Tokuly\Sdk\Generated\Community\V1\ListEventsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListEventsResponse;
use Tokuly\Sdk\Generated\Community\V1\ListMyEventsRequest;
use Tokuly\Sdk\Generated\Community\V1\ListMyEventsResponse;
use Tokuly\Sdk\Generated\Community\V1\RsvpRequest;
use Tokuly\Sdk\Generated\Community\V1\RsvpResponse;
use Tokuly\Sdk\Generated\Community\V1\UpdateEventRequest;
use Tokuly\Sdk\Generated\Community\V1\UpdateEventResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.community.v1.CommunityEventService`.
 */
final class CommunityEventServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.community.v1.CommunityEventService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateEvent' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/CreateEvent', 'request' => CreateEventRequest::class, 'response' => CreateEventResponse::class],
        'UpdateEvent' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/UpdateEvent', 'request' => UpdateEventRequest::class, 'response' => UpdateEventResponse::class],
        'CancelEvent' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/CancelEvent', 'request' => CancelEventRequest::class, 'response' => CancelEventResponse::class],
        'DeleteEvent' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/DeleteEvent', 'request' => DeleteEventRequest::class, 'response' => DeleteEventResponse::class],
        'GetEvent' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/GetEvent', 'request' => GetEventRequest::class, 'response' => GetEventResponse::class],
        'ListEvents' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/ListEvents', 'request' => ListEventsRequest::class, 'response' => ListEventsResponse::class],
        'ListMyEvents' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/ListMyEvents', 'request' => ListMyEventsRequest::class, 'response' => ListMyEventsResponse::class],
        'Rsvp' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/Rsvp', 'request' => RsvpRequest::class, 'response' => RsvpResponse::class],
        'ListAttendees' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/ListAttendees', 'request' => ListAttendeesRequest::class, 'response' => ListAttendeesResponse::class],
        'GetCheckInCode' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/GetCheckInCode', 'request' => GetCheckInCodeRequest::class, 'response' => GetCheckInCodeResponse::class],
        'CheckIn' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/CheckIn', 'request' => CheckInRequest::class, 'response' => CheckInResponse::class],
        'CheckInAttendee' => ['kind' => 'unary', 'path' => '/tokuly.community.v1.CommunityEventService/CheckInAttendee', 'request' => CheckInAttendeeRequest::class, 'response' => CheckInAttendeeResponse::class],
    ];

    /**
     * @param CreateEventRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createEvent(CreateEventRequest|array $request, array $headers = []): CreateEventResponse
    {
        return $this->callUnary('CreateEvent', $request, CreateEventRequest::class, CreateEventResponse::class, $headers);
    }

    /**
     * @param UpdateEventRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateEvent(UpdateEventRequest|array $request, array $headers = []): UpdateEventResponse
    {
        return $this->callUnary('UpdateEvent', $request, UpdateEventRequest::class, UpdateEventResponse::class, $headers);
    }

    /**
     * @param CancelEventRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelEvent(CancelEventRequest|array $request, array $headers = []): CancelEventResponse
    {
        return $this->callUnary('CancelEvent', $request, CancelEventRequest::class, CancelEventResponse::class, $headers);
    }

    /**
     * @param DeleteEventRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteEvent(DeleteEventRequest|array $request, array $headers = []): DeleteEventResponse
    {
        return $this->callUnary('DeleteEvent', $request, DeleteEventRequest::class, DeleteEventResponse::class, $headers);
    }

    /**
     * @param GetEventRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getEvent(GetEventRequest|array $request, array $headers = []): GetEventResponse
    {
        return $this->callUnary('GetEvent', $request, GetEventRequest::class, GetEventResponse::class, $headers);
    }

    /**
     * @param ListEventsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listEvents(ListEventsRequest|array $request, array $headers = []): ListEventsResponse
    {
        return $this->callUnary('ListEvents', $request, ListEventsRequest::class, ListEventsResponse::class, $headers);
    }

    /**
     * @param ListMyEventsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMyEvents(ListMyEventsRequest|array $request, array $headers = []): ListMyEventsResponse
    {
        return $this->callUnary('ListMyEvents', $request, ListMyEventsRequest::class, ListMyEventsResponse::class, $headers);
    }

    /**
     * @param RsvpRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rsvp(RsvpRequest|array $request, array $headers = []): RsvpResponse
    {
        return $this->callUnary('Rsvp', $request, RsvpRequest::class, RsvpResponse::class, $headers);
    }

    /**
     * @param ListAttendeesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAttendees(ListAttendeesRequest|array $request, array $headers = []): ListAttendeesResponse
    {
        return $this->callUnary('ListAttendees', $request, ListAttendeesRequest::class, ListAttendeesResponse::class, $headers);
    }

    /**
     * @param GetCheckInCodeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCheckInCode(GetCheckInCodeRequest|array $request, array $headers = []): GetCheckInCodeResponse
    {
        return $this->callUnary('GetCheckInCode', $request, GetCheckInCodeRequest::class, GetCheckInCodeResponse::class, $headers);
    }

    /**
     * @param CheckInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkIn(CheckInRequest|array $request, array $headers = []): CheckInResponse
    {
        return $this->callUnary('CheckIn', $request, CheckInRequest::class, CheckInResponse::class, $headers);
    }

    /**
     * @param CheckInAttendeeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkInAttendee(CheckInAttendeeRequest|array $request, array $headers = []): CheckInAttendeeResponse
    {
        return $this->callUnary('CheckInAttendee', $request, CheckInAttendeeRequest::class, CheckInAttendeeResponse::class, $headers);
    }
}
