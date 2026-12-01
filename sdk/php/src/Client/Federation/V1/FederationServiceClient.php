<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Federation\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Federation\V1\BlockRemoteAccountRequest;
use Tokuly\Sdk\Generated\Federation\V1\BlockRemoteAccountResponse;
use Tokuly\Sdk\Generated\Federation\V1\FollowRemoteAccountRequest;
use Tokuly\Sdk\Generated\Federation\V1\FollowRemoteAccountResponse;
use Tokuly\Sdk\Generated\Federation\V1\GetFederationSettingsRequest;
use Tokuly\Sdk\Generated\Federation\V1\GetFederationSettingsResponse;
use Tokuly\Sdk\Generated\Federation\V1\HideRemoteServerRequest;
use Tokuly\Sdk\Generated\Federation\V1\HideRemoteServerResponse;
use Tokuly\Sdk\Generated\Federation\V1\ListHiddenRemoteServersRequest;
use Tokuly\Sdk\Generated\Federation\V1\ListHiddenRemoteServersResponse;
use Tokuly\Sdk\Generated\Federation\V1\ListRemoteFollowersRequest;
use Tokuly\Sdk\Generated\Federation\V1\ListRemoteFollowersResponse;
use Tokuly\Sdk\Generated\Federation\V1\ListRemoteFollowingRequest;
use Tokuly\Sdk\Generated\Federation\V1\ListRemoteFollowingResponse;
use Tokuly\Sdk\Generated\Federation\V1\LookUpRemoteAccountRequest;
use Tokuly\Sdk\Generated\Federation\V1\LookUpRemoteAccountResponse;
use Tokuly\Sdk\Generated\Federation\V1\RemoveRemoteFollowerRequest;
use Tokuly\Sdk\Generated\Federation\V1\RemoveRemoteFollowerResponse;
use Tokuly\Sdk\Generated\Federation\V1\RotateFederationKeyRequest;
use Tokuly\Sdk\Generated\Federation\V1\RotateFederationKeyResponse;
use Tokuly\Sdk\Generated\Federation\V1\UnblockRemoteAccountRequest;
use Tokuly\Sdk\Generated\Federation\V1\UnblockRemoteAccountResponse;
use Tokuly\Sdk\Generated\Federation\V1\UnfollowRemoteAccountRequest;
use Tokuly\Sdk\Generated\Federation\V1\UnfollowRemoteAccountResponse;
use Tokuly\Sdk\Generated\Federation\V1\UnhideRemoteServerRequest;
use Tokuly\Sdk\Generated\Federation\V1\UnhideRemoteServerResponse;
use Tokuly\Sdk\Generated\Federation\V1\UpdateFederationSettingsRequest;
use Tokuly\Sdk\Generated\Federation\V1\UpdateFederationSettingsResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.federation.v1.FederationService`.
 */
final class FederationServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.federation.v1.FederationService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'GetFederationSettings' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/GetFederationSettings', 'request' => GetFederationSettingsRequest::class, 'response' => GetFederationSettingsResponse::class],
        'UpdateFederationSettings' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/UpdateFederationSettings', 'request' => UpdateFederationSettingsRequest::class, 'response' => UpdateFederationSettingsResponse::class],
        'RotateFederationKey' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/RotateFederationKey', 'request' => RotateFederationKeyRequest::class, 'response' => RotateFederationKeyResponse::class],
        'ListRemoteFollowers' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/ListRemoteFollowers', 'request' => ListRemoteFollowersRequest::class, 'response' => ListRemoteFollowersResponse::class],
        'RemoveRemoteFollower' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/RemoveRemoteFollower', 'request' => RemoveRemoteFollowerRequest::class, 'response' => RemoveRemoteFollowerResponse::class],
        'LookUpRemoteAccount' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/LookUpRemoteAccount', 'request' => LookUpRemoteAccountRequest::class, 'response' => LookUpRemoteAccountResponse::class],
        'FollowRemoteAccount' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/FollowRemoteAccount', 'request' => FollowRemoteAccountRequest::class, 'response' => FollowRemoteAccountResponse::class],
        'UnfollowRemoteAccount' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/UnfollowRemoteAccount', 'request' => UnfollowRemoteAccountRequest::class, 'response' => UnfollowRemoteAccountResponse::class],
        'ListRemoteFollowing' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/ListRemoteFollowing', 'request' => ListRemoteFollowingRequest::class, 'response' => ListRemoteFollowingResponse::class],
        'BlockRemoteAccount' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/BlockRemoteAccount', 'request' => BlockRemoteAccountRequest::class, 'response' => BlockRemoteAccountResponse::class],
        'UnblockRemoteAccount' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/UnblockRemoteAccount', 'request' => UnblockRemoteAccountRequest::class, 'response' => UnblockRemoteAccountResponse::class],
        'HideRemoteServer' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/HideRemoteServer', 'request' => HideRemoteServerRequest::class, 'response' => HideRemoteServerResponse::class],
        'UnhideRemoteServer' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/UnhideRemoteServer', 'request' => UnhideRemoteServerRequest::class, 'response' => UnhideRemoteServerResponse::class],
        'ListHiddenRemoteServers' => ['kind' => 'unary', 'path' => '/tokuly.federation.v1.FederationService/ListHiddenRemoteServers', 'request' => ListHiddenRemoteServersRequest::class, 'response' => ListHiddenRemoteServersResponse::class],
    ];

    /**
     * @param GetFederationSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getFederationSettings(GetFederationSettingsRequest|array $request, array $headers = []): GetFederationSettingsResponse
    {
        return $this->callUnary('GetFederationSettings', $request, GetFederationSettingsRequest::class, GetFederationSettingsResponse::class, $headers);
    }

    /**
     * @param UpdateFederationSettingsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function updateFederationSettings(UpdateFederationSettingsRequest|array $request, array $headers = []): UpdateFederationSettingsResponse
    {
        return $this->callUnary('UpdateFederationSettings', $request, UpdateFederationSettingsRequest::class, UpdateFederationSettingsResponse::class, $headers);
    }

    /**
     * @param RotateFederationKeyRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function rotateFederationKey(RotateFederationKeyRequest|array $request, array $headers = []): RotateFederationKeyResponse
    {
        return $this->callUnary('RotateFederationKey', $request, RotateFederationKeyRequest::class, RotateFederationKeyResponse::class, $headers);
    }

    /**
     * @param ListRemoteFollowersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRemoteFollowers(ListRemoteFollowersRequest|array $request, array $headers = []): ListRemoteFollowersResponse
    {
        return $this->callUnary('ListRemoteFollowers', $request, ListRemoteFollowersRequest::class, ListRemoteFollowersResponse::class, $headers);
    }

    /**
     * @param RemoveRemoteFollowerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function removeRemoteFollower(RemoveRemoteFollowerRequest|array $request, array $headers = []): RemoveRemoteFollowerResponse
    {
        return $this->callUnary('RemoveRemoteFollower', $request, RemoveRemoteFollowerRequest::class, RemoveRemoteFollowerResponse::class, $headers);
    }

    /**
     * @param LookUpRemoteAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function lookUpRemoteAccount(LookUpRemoteAccountRequest|array $request, array $headers = []): LookUpRemoteAccountResponse
    {
        return $this->callUnary('LookUpRemoteAccount', $request, LookUpRemoteAccountRequest::class, LookUpRemoteAccountResponse::class, $headers);
    }

    /**
     * @param FollowRemoteAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function followRemoteAccount(FollowRemoteAccountRequest|array $request, array $headers = []): FollowRemoteAccountResponse
    {
        return $this->callUnary('FollowRemoteAccount', $request, FollowRemoteAccountRequest::class, FollowRemoteAccountResponse::class, $headers);
    }

    /**
     * @param UnfollowRemoteAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unfollowRemoteAccount(UnfollowRemoteAccountRequest|array $request, array $headers = []): UnfollowRemoteAccountResponse
    {
        return $this->callUnary('UnfollowRemoteAccount', $request, UnfollowRemoteAccountRequest::class, UnfollowRemoteAccountResponse::class, $headers);
    }

    /**
     * @param ListRemoteFollowingRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listRemoteFollowing(ListRemoteFollowingRequest|array $request, array $headers = []): ListRemoteFollowingResponse
    {
        return $this->callUnary('ListRemoteFollowing', $request, ListRemoteFollowingRequest::class, ListRemoteFollowingResponse::class, $headers);
    }

    /**
     * @param BlockRemoteAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function blockRemoteAccount(BlockRemoteAccountRequest|array $request, array $headers = []): BlockRemoteAccountResponse
    {
        return $this->callUnary('BlockRemoteAccount', $request, BlockRemoteAccountRequest::class, BlockRemoteAccountResponse::class, $headers);
    }

    /**
     * @param UnblockRemoteAccountRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unblockRemoteAccount(UnblockRemoteAccountRequest|array $request, array $headers = []): UnblockRemoteAccountResponse
    {
        return $this->callUnary('UnblockRemoteAccount', $request, UnblockRemoteAccountRequest::class, UnblockRemoteAccountResponse::class, $headers);
    }

    /**
     * @param HideRemoteServerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function hideRemoteServer(HideRemoteServerRequest|array $request, array $headers = []): HideRemoteServerResponse
    {
        return $this->callUnary('HideRemoteServer', $request, HideRemoteServerRequest::class, HideRemoteServerResponse::class, $headers);
    }

    /**
     * @param UnhideRemoteServerRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unhideRemoteServer(UnhideRemoteServerRequest|array $request, array $headers = []): UnhideRemoteServerResponse
    {
        return $this->callUnary('UnhideRemoteServer', $request, UnhideRemoteServerRequest::class, UnhideRemoteServerResponse::class, $headers);
    }

    /**
     * @param ListHiddenRemoteServersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listHiddenRemoteServers(ListHiddenRemoteServersRequest|array $request, array $headers = []): ListHiddenRemoteServersResponse
    {
        return $this->callUnary('ListHiddenRemoteServers', $request, ListHiddenRemoteServersRequest::class, ListHiddenRemoteServersResponse::class, $headers);
    }
}
