<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Identity\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Identity\V1\BeginConnectionRequest;
use Tokuly\Sdk\Generated\Identity\V1\BeginConnectionResponse;
use Tokuly\Sdk\Generated\Identity\V1\BeginTotpSetupRequest;
use Tokuly\Sdk\Generated\Identity\V1\BeginTotpSetupResponse;
use Tokuly\Sdk\Generated\Identity\V1\CancelAccountDeletionRequest;
use Tokuly\Sdk\Generated\Identity\V1\CancelAccountDeletionResponse;
use Tokuly\Sdk\Generated\Identity\V1\ChangeEmailRequest;
use Tokuly\Sdk\Generated\Identity\V1\ChangeEmailResponse;
use Tokuly\Sdk\Generated\Identity\V1\ChangePasswordRequest;
use Tokuly\Sdk\Generated\Identity\V1\ChangePasswordResponse;
use Tokuly\Sdk\Generated\Identity\V1\DeleteConnectionRequest;
use Tokuly\Sdk\Generated\Identity\V1\DeleteConnectionResponse;
use Tokuly\Sdk\Generated\Identity\V1\DeletePasskeyRequest;
use Tokuly\Sdk\Generated\Identity\V1\DeletePasskeyResponse;
use Tokuly\Sdk\Generated\Identity\V1\DisableTotpRequest;
use Tokuly\Sdk\Generated\Identity\V1\DisableTotpResponse;
use Tokuly\Sdk\Generated\Identity\V1\EnableTotpRequest;
use Tokuly\Sdk\Generated\Identity\V1\EnableTotpResponse;
use Tokuly\Sdk\Generated\Identity\V1\FinishConnectionRequest;
use Tokuly\Sdk\Generated\Identity\V1\FinishConnectionResponse;
use Tokuly\Sdk\Generated\Identity\V1\GetMeRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetMeResponse;
use Tokuly\Sdk\Generated\Identity\V1\GetSettingsRequest;
use Tokuly\Sdk\Generated\Identity\V1\GetSettingsResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListConnectionsRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListConnectionsResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListPasskeysRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListPasskeysResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListSecurityEventsRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListSecurityEventsResponse;
use Tokuly\Sdk\Generated\Identity\V1\ListSessionsRequest;
use Tokuly\Sdk\Generated\Identity\V1\ListSessionsResponse;
use Tokuly\Sdk\Generated\Identity\V1\PinSongRequest;
use Tokuly\Sdk\Generated\Identity\V1\PinSongResponse;
use Tokuly\Sdk\Generated\Identity\V1\RecheckProfileLinksRequest;
use Tokuly\Sdk\Generated\Identity\V1\RecheckProfileLinksResponse;
use Tokuly\Sdk\Generated\Identity\V1\RequestAccountDeletionRequest;
use Tokuly\Sdk\Generated\Identity\V1\RequestAccountDeletionResponse;
use Tokuly\Sdk\Generated\Identity\V1\RequestDataExportRequest;
use Tokuly\Sdk\Generated\Identity\V1\RequestDataExportResponse;
use Tokuly\Sdk\Generated\Identity\V1\RevokeSessionRequest;
use Tokuly\Sdk\Generated\Identity\V1\RevokeSessionResponse;
use Tokuly\Sdk\Generated\Identity\V1\SetBirthdateRequest;
use Tokuly\Sdk\Generated\Identity\V1\SetBirthdateResponse;
use Tokuly\Sdk\Generated\Identity\V1\SetStatusRequest;
use Tokuly\Sdk\Generated\Identity\V1\SetStatusResponse;
use Tokuly\Sdk\Generated\Identity\V1\UpdateProfileExtrasRequest;
use Tokuly\Sdk\Generated\Identity\V1\UpdateProfileExtrasResponse;
use Tokuly\Sdk\Generated\Identity\V1\UpdateProfileRequest;
use Tokuly\Sdk\Generated\Identity\V1\UpdateProfileResponse;
use Tokuly\Sdk\Generated\Identity\V1\UpdateSettingsRequest;
use Tokuly\Sdk\Generated\Identity\V1\UpdateSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.identity.v1.AccountService`.
 */
final class AccountServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.identity.v1.AccountService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetMe' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/GetMe', 'request' => GetMeRequest::class, 'response' => GetMeResponse::class],
        'UpdateProfile' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/UpdateProfile', 'request' => UpdateProfileRequest::class, 'response' => UpdateProfileResponse::class],
        'SetStatus' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/SetStatus', 'request' => SetStatusRequest::class, 'response' => SetStatusResponse::class],
        'GetSettings' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/GetSettings', 'request' => GetSettingsRequest::class, 'response' => GetSettingsResponse::class],
        'UpdateSettings' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/UpdateSettings', 'request' => UpdateSettingsRequest::class, 'response' => UpdateSettingsResponse::class],
        'SetBirthdate' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/SetBirthdate', 'request' => SetBirthdateRequest::class, 'response' => SetBirthdateResponse::class],
        'ChangePassword' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ChangePassword', 'request' => ChangePasswordRequest::class, 'response' => ChangePasswordResponse::class],
        'ChangeEmail' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ChangeEmail', 'request' => ChangeEmailRequest::class, 'response' => ChangeEmailResponse::class],
        'ListSessions' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ListSessions', 'request' => ListSessionsRequest::class, 'response' => ListSessionsResponse::class],
        'RevokeSession' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/RevokeSession', 'request' => RevokeSessionRequest::class, 'response' => RevokeSessionResponse::class],
        'ListPasskeys' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ListPasskeys', 'request' => ListPasskeysRequest::class, 'response' => ListPasskeysResponse::class],
        'DeletePasskey' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/DeletePasskey', 'request' => DeletePasskeyRequest::class, 'response' => DeletePasskeyResponse::class],
        'BeginTotpSetup' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/BeginTotpSetup', 'request' => BeginTotpSetupRequest::class, 'response' => BeginTotpSetupResponse::class],
        'EnableTotp' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/EnableTotp', 'request' => EnableTotpRequest::class, 'response' => EnableTotpResponse::class],
        'DisableTotp' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/DisableTotp', 'request' => DisableTotpRequest::class, 'response' => DisableTotpResponse::class],
        'ListSecurityEvents' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ListSecurityEvents', 'request' => ListSecurityEventsRequest::class, 'response' => ListSecurityEventsResponse::class],
        'RequestAccountDeletion' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/RequestAccountDeletion', 'request' => RequestAccountDeletionRequest::class, 'response' => RequestAccountDeletionResponse::class],
        'CancelAccountDeletion' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/CancelAccountDeletion', 'request' => CancelAccountDeletionRequest::class, 'response' => CancelAccountDeletionResponse::class],
        'RequestDataExport' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/RequestDataExport', 'request' => RequestDataExportRequest::class, 'response' => RequestDataExportResponse::class],
        'ListConnections' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/ListConnections', 'request' => ListConnectionsRequest::class, 'response' => ListConnectionsResponse::class],
        'BeginConnection' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/BeginConnection', 'request' => BeginConnectionRequest::class, 'response' => BeginConnectionResponse::class],
        'FinishConnection' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/FinishConnection', 'request' => FinishConnectionRequest::class, 'response' => FinishConnectionResponse::class],
        'DeleteConnection' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/DeleteConnection', 'request' => DeleteConnectionRequest::class, 'response' => DeleteConnectionResponse::class],
        'UpdateProfileExtras' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/UpdateProfileExtras', 'request' => UpdateProfileExtrasRequest::class, 'response' => UpdateProfileExtrasResponse::class],
        'PinSong' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/PinSong', 'request' => PinSongRequest::class, 'response' => PinSongResponse::class],
        'RecheckProfileLinks' => ['kind' => 'unary', 'path' => '/tokuly.identity.v1.AccountService/RecheckProfileLinks', 'request' => RecheckProfileLinksRequest::class, 'response' => RecheckProfileLinksResponse::class],
    ];

    /**
     * @param GetMeRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMe(GetMeRequest|array $request, array $headers = []): GetMeResponse
    {
        return $this->callUnary('GetMe', $request, GetMeRequest::class, GetMeResponse::class, $headers);
    }

    /**
     * @param UpdateProfileRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateProfile(UpdateProfileRequest|array $request, array $headers = []): UpdateProfileResponse
    {
        return $this->callUnary('UpdateProfile', $request, UpdateProfileRequest::class, UpdateProfileResponse::class, $headers);
    }

    /**
     * @param SetStatusRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setStatus(SetStatusRequest|array $request, array $headers = []): SetStatusResponse
    {
        return $this->callUnary('SetStatus', $request, SetStatusRequest::class, SetStatusResponse::class, $headers);
    }

    /**
     * @param GetSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getSettings(GetSettingsRequest|array $request, array $headers = []): GetSettingsResponse
    {
        return $this->callUnary('GetSettings', $request, GetSettingsRequest::class, GetSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateSettings(UpdateSettingsRequest|array $request, array $headers = []): UpdateSettingsResponse
    {
        return $this->callUnary('UpdateSettings', $request, UpdateSettingsRequest::class, UpdateSettingsResponse::class, $headers);
    }

    /**
     * @param SetBirthdateRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setBirthdate(SetBirthdateRequest|array $request, array $headers = []): SetBirthdateResponse
    {
        return $this->callUnary('SetBirthdate', $request, SetBirthdateRequest::class, SetBirthdateResponse::class, $headers);
    }

    /**
     * @param ChangePasswordRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function changePassword(ChangePasswordRequest|array $request, array $headers = []): ChangePasswordResponse
    {
        return $this->callUnary('ChangePassword', $request, ChangePasswordRequest::class, ChangePasswordResponse::class, $headers);
    }

    /**
     * @param ChangeEmailRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function changeEmail(ChangeEmailRequest|array $request, array $headers = []): ChangeEmailResponse
    {
        return $this->callUnary('ChangeEmail', $request, ChangeEmailRequest::class, ChangeEmailResponse::class, $headers);
    }

    /**
     * @param ListSessionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSessions(ListSessionsRequest|array $request, array $headers = []): ListSessionsResponse
    {
        return $this->callUnary('ListSessions', $request, ListSessionsRequest::class, ListSessionsResponse::class, $headers);
    }

    /**
     * @param RevokeSessionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeSession(RevokeSessionRequest|array $request, array $headers = []): RevokeSessionResponse
    {
        return $this->callUnary('RevokeSession', $request, RevokeSessionRequest::class, RevokeSessionResponse::class, $headers);
    }

    /**
     * @param ListPasskeysRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listPasskeys(ListPasskeysRequest|array $request, array $headers = []): ListPasskeysResponse
    {
        return $this->callUnary('ListPasskeys', $request, ListPasskeysRequest::class, ListPasskeysResponse::class, $headers);
    }

    /**
     * @param DeletePasskeyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deletePasskey(DeletePasskeyRequest|array $request, array $headers = []): DeletePasskeyResponse
    {
        return $this->callUnary('DeletePasskey', $request, DeletePasskeyRequest::class, DeletePasskeyResponse::class, $headers);
    }

    /**
     * @param BeginTotpSetupRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function beginTotpSetup(BeginTotpSetupRequest|array $request, array $headers = []): BeginTotpSetupResponse
    {
        return $this->callUnary('BeginTotpSetup', $request, BeginTotpSetupRequest::class, BeginTotpSetupResponse::class, $headers);
    }

    /**
     * @param EnableTotpRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function enableTotp(EnableTotpRequest|array $request, array $headers = []): EnableTotpResponse
    {
        return $this->callUnary('EnableTotp', $request, EnableTotpRequest::class, EnableTotpResponse::class, $headers);
    }

    /**
     * @param DisableTotpRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function disableTotp(DisableTotpRequest|array $request, array $headers = []): DisableTotpResponse
    {
        return $this->callUnary('DisableTotp', $request, DisableTotpRequest::class, DisableTotpResponse::class, $headers);
    }

    /**
     * @param ListSecurityEventsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listSecurityEvents(ListSecurityEventsRequest|array $request, array $headers = []): ListSecurityEventsResponse
    {
        return $this->callUnary('ListSecurityEvents', $request, ListSecurityEventsRequest::class, ListSecurityEventsResponse::class, $headers);
    }

    /**
     * @param RequestAccountDeletionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestAccountDeletion(RequestAccountDeletionRequest|array $request, array $headers = []): RequestAccountDeletionResponse
    {
        return $this->callUnary('RequestAccountDeletion', $request, RequestAccountDeletionRequest::class, RequestAccountDeletionResponse::class, $headers);
    }

    /**
     * @param CancelAccountDeletionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function cancelAccountDeletion(CancelAccountDeletionRequest|array $request, array $headers = []): CancelAccountDeletionResponse
    {
        return $this->callUnary('CancelAccountDeletion', $request, CancelAccountDeletionRequest::class, CancelAccountDeletionResponse::class, $headers);
    }

    /**
     * @param RequestDataExportRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function requestDataExport(RequestDataExportRequest|array $request, array $headers = []): RequestDataExportResponse
    {
        return $this->callUnary('RequestDataExport', $request, RequestDataExportRequest::class, RequestDataExportResponse::class, $headers);
    }

    /**
     * @param ListConnectionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listConnections(ListConnectionsRequest|array $request, array $headers = []): ListConnectionsResponse
    {
        return $this->callUnary('ListConnections', $request, ListConnectionsRequest::class, ListConnectionsResponse::class, $headers);
    }

    /**
     * @param BeginConnectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function beginConnection(BeginConnectionRequest|array $request, array $headers = []): BeginConnectionResponse
    {
        return $this->callUnary('BeginConnection', $request, BeginConnectionRequest::class, BeginConnectionResponse::class, $headers);
    }

    /**
     * @param FinishConnectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function finishConnection(FinishConnectionRequest|array $request, array $headers = []): FinishConnectionResponse
    {
        return $this->callUnary('FinishConnection', $request, FinishConnectionRequest::class, FinishConnectionResponse::class, $headers);
    }

    /**
     * @param DeleteConnectionRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteConnection(DeleteConnectionRequest|array $request, array $headers = []): DeleteConnectionResponse
    {
        return $this->callUnary('DeleteConnection', $request, DeleteConnectionRequest::class, DeleteConnectionResponse::class, $headers);
    }

    /**
     * @param UpdateProfileExtrasRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateProfileExtras(UpdateProfileExtrasRequest|array $request, array $headers = []): UpdateProfileExtrasResponse
    {
        return $this->callUnary('UpdateProfileExtras', $request, UpdateProfileExtrasRequest::class, UpdateProfileExtrasResponse::class, $headers);
    }

    /**
     * @param PinSongRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pinSong(PinSongRequest|array $request, array $headers = []): PinSongResponse
    {
        return $this->callUnary('PinSong', $request, PinSongRequest::class, PinSongResponse::class, $headers);
    }

    /**
     * @param RecheckProfileLinksRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function recheckProfileLinks(RecheckProfileLinksRequest|array $request, array $headers = []): RecheckProfileLinksResponse
    {
        return $this->callUnary('RecheckProfileLinks', $request, RecheckProfileLinksRequest::class, RecheckProfileLinksResponse::class, $headers);
    }
}
