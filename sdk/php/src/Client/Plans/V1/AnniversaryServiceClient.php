<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Plans\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Plans\V1\CreateCountdownRequest;
use Tokuly\Sdk\Generated\Plans\V1\CreateCountdownResponse;
use Tokuly\Sdk\Generated\Plans\V1\DeleteCountdownRequest;
use Tokuly\Sdk\Generated\Plans\V1\DeleteCountdownResponse;
use Tokuly\Sdk\Generated\Plans\V1\EndAnniversaryRequest;
use Tokuly\Sdk\Generated\Plans\V1\EndAnniversaryResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetCountdownRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetCountdownResponse;
use Tokuly\Sdk\Generated\Plans\V1\GetPlansSettingsRequest;
use Tokuly\Sdk\Generated\Plans\V1\GetPlansSettingsResponse;
use Tokuly\Sdk\Generated\Plans\V1\InviteCoupleRequest;
use Tokuly\Sdk\Generated\Plans\V1\InviteCoupleResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListAnniversariesRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListAnniversariesResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListBirthdaysRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListBirthdaysResponse;
use Tokuly\Sdk\Generated\Plans\V1\ListCountdownsRequest;
use Tokuly\Sdk\Generated\Plans\V1\ListCountdownsResponse;
use Tokuly\Sdk\Generated\Plans\V1\RespondCoupleInviteRequest;
use Tokuly\Sdk\Generated\Plans\V1\RespondCoupleInviteResponse;
use Tokuly\Sdk\Generated\Plans\V1\StartFriendshipCounterRequest;
use Tokuly\Sdk\Generated\Plans\V1\StartFriendshipCounterResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdateAnniversaryRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdateAnniversaryResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdateCountdownRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdateCountdownResponse;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePlansSettingsRequest;
use Tokuly\Sdk\Generated\Plans\V1\UpdatePlansSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.plans.v1.AnniversaryService`.
 */
final class AnniversaryServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.plans.v1.AnniversaryService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'CreateCountdown' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/CreateCountdown', 'request' => CreateCountdownRequest::class, 'response' => CreateCountdownResponse::class],
        'UpdateCountdown' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/UpdateCountdown', 'request' => UpdateCountdownRequest::class, 'response' => UpdateCountdownResponse::class],
        'DeleteCountdown' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/DeleteCountdown', 'request' => DeleteCountdownRequest::class, 'response' => DeleteCountdownResponse::class],
        'GetCountdown' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/GetCountdown', 'request' => GetCountdownRequest::class, 'response' => GetCountdownResponse::class],
        'ListCountdowns' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/ListCountdowns', 'request' => ListCountdownsRequest::class, 'response' => ListCountdownsResponse::class],
        'StartFriendshipCounter' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/StartFriendshipCounter', 'request' => StartFriendshipCounterRequest::class, 'response' => StartFriendshipCounterResponse::class],
        'InviteCouple' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/InviteCouple', 'request' => InviteCoupleRequest::class, 'response' => InviteCoupleResponse::class],
        'RespondCoupleInvite' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/RespondCoupleInvite', 'request' => RespondCoupleInviteRequest::class, 'response' => RespondCoupleInviteResponse::class],
        'UpdateAnniversary' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/UpdateAnniversary', 'request' => UpdateAnniversaryRequest::class, 'response' => UpdateAnniversaryResponse::class],
        'EndAnniversary' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/EndAnniversary', 'request' => EndAnniversaryRequest::class, 'response' => EndAnniversaryResponse::class],
        'ListAnniversaries' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/ListAnniversaries', 'request' => ListAnniversariesRequest::class, 'response' => ListAnniversariesResponse::class],
        'ListBirthdays' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/ListBirthdays', 'request' => ListBirthdaysRequest::class, 'response' => ListBirthdaysResponse::class],
        'GetPlansSettings' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/GetPlansSettings', 'request' => GetPlansSettingsRequest::class, 'response' => GetPlansSettingsResponse::class],
        'UpdatePlansSettings' => ['kind' => 'unary', 'path' => '/tokuly.plans.v1.AnniversaryService/UpdatePlansSettings', 'request' => UpdatePlansSettingsRequest::class, 'response' => UpdatePlansSettingsResponse::class],
    ];

    /**
     * @param CreateCountdownRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function createCountdown(CreateCountdownRequest|array $request, array $headers = []): CreateCountdownResponse
    {
        return $this->callUnary('CreateCountdown', $request, CreateCountdownRequest::class, CreateCountdownResponse::class, $headers);
    }

    /**
     * @param UpdateCountdownRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateCountdown(UpdateCountdownRequest|array $request, array $headers = []): UpdateCountdownResponse
    {
        return $this->callUnary('UpdateCountdown', $request, UpdateCountdownRequest::class, UpdateCountdownResponse::class, $headers);
    }

    /**
     * @param DeleteCountdownRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteCountdown(DeleteCountdownRequest|array $request, array $headers = []): DeleteCountdownResponse
    {
        return $this->callUnary('DeleteCountdown', $request, DeleteCountdownRequest::class, DeleteCountdownResponse::class, $headers);
    }

    /**
     * @param GetCountdownRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getCountdown(GetCountdownRequest|array $request, array $headers = []): GetCountdownResponse
    {
        return $this->callUnary('GetCountdown', $request, GetCountdownRequest::class, GetCountdownResponse::class, $headers);
    }

    /**
     * @param ListCountdownsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listCountdowns(ListCountdownsRequest|array $request, array $headers = []): ListCountdownsResponse
    {
        return $this->callUnary('ListCountdowns', $request, ListCountdownsRequest::class, ListCountdownsResponse::class, $headers);
    }

    /**
     * @param StartFriendshipCounterRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startFriendshipCounter(StartFriendshipCounterRequest|array $request, array $headers = []): StartFriendshipCounterResponse
    {
        return $this->callUnary('StartFriendshipCounter', $request, StartFriendshipCounterRequest::class, StartFriendshipCounterResponse::class, $headers);
    }

    /**
     * @param InviteCoupleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function inviteCouple(InviteCoupleRequest|array $request, array $headers = []): InviteCoupleResponse
    {
        return $this->callUnary('InviteCouple', $request, InviteCoupleRequest::class, InviteCoupleResponse::class, $headers);
    }

    /**
     * @param RespondCoupleInviteRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function respondCoupleInvite(RespondCoupleInviteRequest|array $request, array $headers = []): RespondCoupleInviteResponse
    {
        return $this->callUnary('RespondCoupleInvite', $request, RespondCoupleInviteRequest::class, RespondCoupleInviteResponse::class, $headers);
    }

    /**
     * @param UpdateAnniversaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateAnniversary(UpdateAnniversaryRequest|array $request, array $headers = []): UpdateAnniversaryResponse
    {
        return $this->callUnary('UpdateAnniversary', $request, UpdateAnniversaryRequest::class, UpdateAnniversaryResponse::class, $headers);
    }

    /**
     * @param EndAnniversaryRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function endAnniversary(EndAnniversaryRequest|array $request, array $headers = []): EndAnniversaryResponse
    {
        return $this->callUnary('EndAnniversary', $request, EndAnniversaryRequest::class, EndAnniversaryResponse::class, $headers);
    }

    /**
     * @param ListAnniversariesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listAnniversaries(ListAnniversariesRequest|array $request, array $headers = []): ListAnniversariesResponse
    {
        return $this->callUnary('ListAnniversaries', $request, ListAnniversariesRequest::class, ListAnniversariesResponse::class, $headers);
    }

    /**
     * @param ListBirthdaysRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listBirthdays(ListBirthdaysRequest|array $request, array $headers = []): ListBirthdaysResponse
    {
        return $this->callUnary('ListBirthdays', $request, ListBirthdaysRequest::class, ListBirthdaysResponse::class, $headers);
    }

    /**
     * @param GetPlansSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPlansSettings(GetPlansSettingsRequest|array $request, array $headers = []): GetPlansSettingsResponse
    {
        return $this->callUnary('GetPlansSettings', $request, GetPlansSettingsRequest::class, GetPlansSettingsResponse::class, $headers);
    }

    /**
     * @param UpdatePlansSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePlansSettings(UpdatePlansSettingsRequest|array $request, array $headers = []): UpdatePlansSettingsResponse
    {
        return $this->callUnary('UpdatePlansSettings', $request, UpdatePlansSettingsRequest::class, UpdatePlansSettingsResponse::class, $headers);
    }
}
