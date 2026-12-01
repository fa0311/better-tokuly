<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Plans\V1\AnswerPollRequest;
use Tokuly\Sdk\Generated\Plans\V1\AnswerPollResponse;
use Tokuly\Sdk\Generated\Plans\V1\ClosePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\ClosePollResponse;
use Tokuly\Sdk\Generated\Plans\V1\CreatePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\CreatePollResponse;
use Tokuly\Sdk\Generated\Plans\V1\DeletePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\DeletePollResponse;
use Tokuly\Sdk\Generated\Plans\V1\FinalizePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\FinalizePollResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetPollRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetPollResponse;
use Tokuly\Sdk\Generated\Plans\V1\InviteToPollRequest;
use Tokuly\Sdk\Generated\Plans\V1\InviteToPollResponse;
use Tokuly\Sdk\Generated\Plans\V1\LeavePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\LeavePollResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListPollsRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListPollsResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemindPollParticipantsRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemindPollParticipantsResponse;
use Tokuly\Sdk\Generated\Plans\V1\RemovePollParticipantRequest;
use Tokuly\Sdk\Generated\Plans\V1\RemovePollParticipantResponse;
use Tokuly\Sdk\Generated\Plans\V1\ReopenPollRequest;
use Tokuly\Sdk\Generated\Plans\V1\ReopenPollResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePollRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePollResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.plans.v1.PollService`.
 */
final class PollServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.plans.v1.PollService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreatePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/CreatePoll', 'request' => CreatePollRequest::class, 'response' => CreatePollResponse::class],
        'GetPoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/GetPoll', 'request' => GetPollRequest::class, 'response' => GetPollResponse::class],
        'UpdatePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/UpdatePoll', 'request' => UpdatePollRequest::class, 'response' => UpdatePollResponse::class],
        'ListPolls' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/ListPolls', 'request' => ListPollsRequest::class, 'response' => ListPollsResponse::class],
        'InviteToPoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/InviteToPoll', 'request' => InviteToPollRequest::class, 'response' => InviteToPollResponse::class],
        'AnswerPoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/AnswerPoll', 'request' => AnswerPollRequest::class, 'response' => AnswerPollResponse::class],
        'ClosePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/ClosePoll', 'request' => ClosePollRequest::class, 'response' => ClosePollResponse::class],
        'ReopenPoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/ReopenPoll', 'request' => ReopenPollRequest::class, 'response' => ReopenPollResponse::class],
        'FinalizePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/FinalizePoll', 'request' => FinalizePollRequest::class, 'response' => FinalizePollResponse::class],
        'DeletePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/DeletePoll', 'request' => DeletePollRequest::class, 'response' => DeletePollResponse::class],
        'LeavePoll' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/LeavePoll', 'request' => LeavePollRequest::class, 'response' => LeavePollResponse::class],
        'RemovePollParticipant' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/RemovePollParticipant', 'request' => RemovePollParticipantRequest::class, 'response' => RemovePollParticipantResponse::class],
        'RemindPollParticipants' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.PollService/RemindPollParticipants', 'request' => RemindPollParticipantsRequest::class, 'response' => RemindPollParticipantsResponse::class],
    ];

    /**
     * @param CreatePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createPoll(CreatePollRequest|array $request, array $headers = []): CreatePollResponse
    {
        return $this->callUnary('CreatePoll', $request, CreatePollRequest::class, CreatePollResponse::class, $headers);
    }

    /**
     * @param GetPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPoll(GetPollRequest|array $request, array $headers = []): GetPollResponse
    {
        return $this->callUnary('GetPoll', $request, GetPollRequest::class, GetPollResponse::class, $headers);
    }

    /**
     * @param UpdatePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePoll(UpdatePollRequest|array $request, array $headers = []): UpdatePollResponse
    {
        return $this->callUnary('UpdatePoll', $request, UpdatePollRequest::class, UpdatePollResponse::class, $headers);
    }

    /**
     * @param ListPollsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPolls(ListPollsRequest|array $request, array $headers = []): ListPollsResponse
    {
        return $this->callUnary('ListPolls', $request, ListPollsRequest::class, ListPollsResponse::class, $headers);
    }

    /**
     * @param InviteToPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteToPoll(InviteToPollRequest|array $request, array $headers = []): InviteToPollResponse
    {
        return $this->callUnary('InviteToPoll', $request, InviteToPollRequest::class, InviteToPollResponse::class, $headers);
    }

    /**
     * @param AnswerPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function answerPoll(AnswerPollRequest|array $request, array $headers = []): AnswerPollResponse
    {
        return $this->callUnary('AnswerPoll', $request, AnswerPollRequest::class, AnswerPollResponse::class, $headers);
    }

    /**
     * @param ClosePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function closePoll(ClosePollRequest|array $request, array $headers = []): ClosePollResponse
    {
        return $this->callUnary('ClosePoll', $request, ClosePollRequest::class, ClosePollResponse::class, $headers);
    }

    /**
     * @param ReopenPollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function reopenPoll(ReopenPollRequest|array $request, array $headers = []): ReopenPollResponse
    {
        return $this->callUnary('ReopenPoll', $request, ReopenPollRequest::class, ReopenPollResponse::class, $headers);
    }

    /**
     * @param FinalizePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function finalizePoll(FinalizePollRequest|array $request, array $headers = []): FinalizePollResponse
    {
        return $this->callUnary('FinalizePoll', $request, FinalizePollRequest::class, FinalizePollResponse::class, $headers);
    }

    /**
     * @param DeletePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePoll(DeletePollRequest|array $request, array $headers = []): DeletePollResponse
    {
        return $this->callUnary('DeletePoll', $request, DeletePollRequest::class, DeletePollResponse::class, $headers);
    }

    /**
     * @param LeavePollRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function leavePoll(LeavePollRequest|array $request, array $headers = []): LeavePollResponse
    {
        return $this->callUnary('LeavePoll', $request, LeavePollRequest::class, LeavePollResponse::class, $headers);
    }

    /**
     * @param RemovePollParticipantRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removePollParticipant(RemovePollParticipantRequest|array $request, array $headers = []): RemovePollParticipantResponse
    {
        return $this->callUnary('RemovePollParticipant', $request, RemovePollParticipantRequest::class, RemovePollParticipantResponse::class, $headers);
    }

    /**
     * @param RemindPollParticipantsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function remindPollParticipants(RemindPollParticipantsRequest|array $request, array $headers = []): RemindPollParticipantsResponse
    {
        return $this->callUnary('RemindPollParticipants', $request, RemindPollParticipantsRequest::class, RemindPollParticipantsResponse::class, $headers);
    }
}
