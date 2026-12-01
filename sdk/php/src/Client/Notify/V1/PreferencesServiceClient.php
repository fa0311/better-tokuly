<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Notify\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Notify\V1\GetPreferencesRequest;
use Tokuly\Sdk\Generated\Notify\V1\GetPreferencesResponse;
use Tokuly\Sdk\Generated\Notify\V1\ListMutedUsersRequest;
use Tokuly\Sdk\Generated\Notify\V1\ListMutedUsersResponse;
use Tokuly\Sdk\Generated\Notify\V1\MuteUserRequest;
use Tokuly\Sdk\Generated\Notify\V1\MuteUserResponse;
use Tokuly\Sdk\Generated\Notify\V1\PausePushRequest;
use Tokuly\Sdk\Generated\Notify\V1\PausePushResponse;
use Tokuly\Sdk\Generated\Notify\V1\ResumePushRequest;
use Tokuly\Sdk\Generated\Notify\V1\ResumePushResponse;
use Tokuly\Sdk\Generated\Notify\V1\UnmuteUserRequest;
use Tokuly\Sdk\Generated\Notify\V1\UnmuteUserResponse;
use Tokuly\Sdk\Generated\Notify\V1\UpdatePreferencesRequest;
use Tokuly\Sdk\Generated\Notify\V1\UpdatePreferencesResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.notify.v1.PreferencesService`.
 */
final class PreferencesServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.notify.v1.PreferencesService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetPreferences' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/GetPreferences', 'request' => GetPreferencesRequest::class, 'response' => GetPreferencesResponse::class],
        'UpdatePreferences' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/UpdatePreferences', 'request' => UpdatePreferencesRequest::class, 'response' => UpdatePreferencesResponse::class],
        'PausePush' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/PausePush', 'request' => PausePushRequest::class, 'response' => PausePushResponse::class],
        'ResumePush' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/ResumePush', 'request' => ResumePushRequest::class, 'response' => ResumePushResponse::class],
        'MuteUser' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/MuteUser', 'request' => MuteUserRequest::class, 'response' => MuteUserResponse::class],
        'UnmuteUser' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/UnmuteUser', 'request' => UnmuteUserRequest::class, 'response' => UnmuteUserResponse::class],
        'ListMutedUsers' => ['kind' => 'unary', 'path' => '/tokuly.notify.v1.PreferencesService/ListMutedUsers', 'request' => ListMutedUsersRequest::class, 'response' => ListMutedUsersResponse::class],
    ];

    /**
     * @param GetPreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getPreferences(GetPreferencesRequest|array $request, array $headers = []): GetPreferencesResponse
    {
        return $this->callUnary('GetPreferences', $request, GetPreferencesRequest::class, GetPreferencesResponse::class, $headers);
    }

    /**
     * @param UpdatePreferencesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updatePreferences(UpdatePreferencesRequest|array $request, array $headers = []): UpdatePreferencesResponse
    {
        return $this->callUnary('UpdatePreferences', $request, UpdatePreferencesRequest::class, UpdatePreferencesResponse::class, $headers);
    }

    /**
     * @param PausePushRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function pausePush(PausePushRequest|array $request, array $headers = []): PausePushResponse
    {
        return $this->callUnary('PausePush', $request, PausePushRequest::class, PausePushResponse::class, $headers);
    }

    /**
     * @param ResumePushRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function resumePush(ResumePushRequest|array $request, array $headers = []): ResumePushResponse
    {
        return $this->callUnary('ResumePush', $request, ResumePushRequest::class, ResumePushResponse::class, $headers);
    }

    /**
     * @param MuteUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function muteUser(MuteUserRequest|array $request, array $headers = []): MuteUserResponse
    {
        return $this->callUnary('MuteUser', $request, MuteUserRequest::class, MuteUserResponse::class, $headers);
    }

    /**
     * @param UnmuteUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unmuteUser(UnmuteUserRequest|array $request, array $headers = []): UnmuteUserResponse
    {
        return $this->callUnary('UnmuteUser', $request, UnmuteUserRequest::class, UnmuteUserResponse::class, $headers);
    }

    /**
     * @param ListMutedUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMutedUsers(ListMutedUsersRequest|array $request, array $headers = []): ListMutedUsersResponse
    {
        return $this->callUnary('ListMutedUsers', $request, ListMutedUsersRequest::class, ListMutedUsersResponse::class, $headers);
    }
}
