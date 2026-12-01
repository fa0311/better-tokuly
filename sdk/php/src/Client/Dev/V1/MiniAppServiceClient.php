<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Dev\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Dev\V1\CheckMiniAppFriendsRequest;
use Tokuly\Sdk\Generated\Dev\V1\CheckMiniAppFriendsResponse;
use Tokuly\Sdk\Generated\Dev\V1\DeleteMiniAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\DeleteMiniAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppPeopleRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppPeopleResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppReviewRequest;
use Tokuly\Sdk\Generated\Dev\V1\GetMiniAppReviewResponse;
use Tokuly\Sdk\Generated\Dev\V1\GrantMiniAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\GrantMiniAppResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppScopesRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppScopesResponse;
use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppsRequest;
use Tokuly\Sdk\Generated\Dev\V1\ListMiniAppsResponse;
use Tokuly\Sdk\Generated\Dev\V1\RevokeMiniAppGrantRequest;
use Tokuly\Sdk\Generated\Dev\V1\RevokeMiniAppGrantResponse;
use Tokuly\Sdk\Generated\Dev\V1\SetMiniAppManifestRequest;
use Tokuly\Sdk\Generated\Dev\V1\SetMiniAppManifestResponse;
use Tokuly\Sdk\Generated\Dev\V1\StartMiniAppSignInRequest;
use Tokuly\Sdk\Generated\Dev\V1\StartMiniAppSignInResponse;
use Tokuly\Sdk\Generated\Dev\V1\SubmitMiniAppRequest;
use Tokuly\Sdk\Generated\Dev\V1\SubmitMiniAppResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.dev.v1.MiniAppService`.
 */
final class MiniAppServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.dev.v1.MiniAppService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'ListMiniAppScopes' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/ListMiniAppScopes', 'request' => ListMiniAppScopesRequest::class, 'response' => ListMiniAppScopesResponse::class],
        'GetMiniAppReview' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/GetMiniAppReview', 'request' => GetMiniAppReviewRequest::class, 'response' => GetMiniAppReviewResponse::class],
        'SetMiniAppManifest' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/SetMiniAppManifest', 'request' => SetMiniAppManifestRequest::class, 'response' => SetMiniAppManifestResponse::class],
        'SubmitMiniApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/SubmitMiniApp', 'request' => SubmitMiniAppRequest::class, 'response' => SubmitMiniAppResponse::class],
        'DeleteMiniApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/DeleteMiniApp', 'request' => DeleteMiniAppRequest::class, 'response' => DeleteMiniAppResponse::class],
        'GetMiniApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/GetMiniApp', 'request' => GetMiniAppRequest::class, 'response' => GetMiniAppResponse::class],
        'ListMiniApps' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/ListMiniApps', 'request' => ListMiniAppsRequest::class, 'response' => ListMiniAppsResponse::class],
        'GrantMiniApp' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/GrantMiniApp', 'request' => GrantMiniAppRequest::class, 'response' => GrantMiniAppResponse::class],
        'RevokeMiniAppGrant' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/RevokeMiniAppGrant', 'request' => RevokeMiniAppGrantRequest::class, 'response' => RevokeMiniAppGrantResponse::class],
        'GetMiniAppPeople' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/GetMiniAppPeople', 'request' => GetMiniAppPeopleRequest::class, 'response' => GetMiniAppPeopleResponse::class],
        'CheckMiniAppFriends' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/CheckMiniAppFriends', 'request' => CheckMiniAppFriendsRequest::class, 'response' => CheckMiniAppFriendsResponse::class],
        'StartMiniAppSignIn' => ['kind' => 'unary', 'path' => '/tokuly.dev.v1.MiniAppService/StartMiniAppSignIn', 'request' => StartMiniAppSignInRequest::class, 'response' => StartMiniAppSignInResponse::class],
    ];

    /**
     * @param ListMiniAppScopesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMiniAppScopes(ListMiniAppScopesRequest|array $request, array $headers = []): ListMiniAppScopesResponse
    {
        return $this->callUnary('ListMiniAppScopes', $request, ListMiniAppScopesRequest::class, ListMiniAppScopesResponse::class, $headers);
    }

    /**
     * @param GetMiniAppReviewRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMiniAppReview(GetMiniAppReviewRequest|array $request, array $headers = []): GetMiniAppReviewResponse
    {
        return $this->callUnary('GetMiniAppReview', $request, GetMiniAppReviewRequest::class, GetMiniAppReviewResponse::class, $headers);
    }

    /**
     * @param SetMiniAppManifestRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setMiniAppManifest(SetMiniAppManifestRequest|array $request, array $headers = []): SetMiniAppManifestResponse
    {
        return $this->callUnary('SetMiniAppManifest', $request, SetMiniAppManifestRequest::class, SetMiniAppManifestResponse::class, $headers);
    }

    /**
     * @param SubmitMiniAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function submitMiniApp(SubmitMiniAppRequest|array $request, array $headers = []): SubmitMiniAppResponse
    {
        return $this->callUnary('SubmitMiniApp', $request, SubmitMiniAppRequest::class, SubmitMiniAppResponse::class, $headers);
    }

    /**
     * @param DeleteMiniAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function deleteMiniApp(DeleteMiniAppRequest|array $request, array $headers = []): DeleteMiniAppResponse
    {
        return $this->callUnary('DeleteMiniApp', $request, DeleteMiniAppRequest::class, DeleteMiniAppResponse::class, $headers);
    }

    /**
     * @param GetMiniAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMiniApp(GetMiniAppRequest|array $request, array $headers = []): GetMiniAppResponse
    {
        return $this->callUnary('GetMiniApp', $request, GetMiniAppRequest::class, GetMiniAppResponse::class, $headers);
    }

    /**
     * @param ListMiniAppsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function listMiniApps(ListMiniAppsRequest|array $request, array $headers = []): ListMiniAppsResponse
    {
        return $this->callUnary('ListMiniApps', $request, ListMiniAppsRequest::class, ListMiniAppsResponse::class, $headers);
    }

    /**
     * @param GrantMiniAppRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function grantMiniApp(GrantMiniAppRequest|array $request, array $headers = []): GrantMiniAppResponse
    {
        return $this->callUnary('GrantMiniApp', $request, GrantMiniAppRequest::class, GrantMiniAppResponse::class, $headers);
    }

    /**
     * @param RevokeMiniAppGrantRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeMiniAppGrant(RevokeMiniAppGrantRequest|array $request, array $headers = []): RevokeMiniAppGrantResponse
    {
        return $this->callUnary('RevokeMiniAppGrant', $request, RevokeMiniAppGrantRequest::class, RevokeMiniAppGrantResponse::class, $headers);
    }

    /**
     * @param GetMiniAppPeopleRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getMiniAppPeople(GetMiniAppPeopleRequest|array $request, array $headers = []): GetMiniAppPeopleResponse
    {
        return $this->callUnary('GetMiniAppPeople', $request, GetMiniAppPeopleRequest::class, GetMiniAppPeopleResponse::class, $headers);
    }

    /**
     * @param CheckMiniAppFriendsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function checkMiniAppFriends(CheckMiniAppFriendsRequest|array $request, array $headers = []): CheckMiniAppFriendsResponse
    {
        return $this->callUnary('CheckMiniAppFriends', $request, CheckMiniAppFriendsRequest::class, CheckMiniAppFriendsResponse::class, $headers);
    }

    /**
     * @param StartMiniAppSignInRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function startMiniAppSignIn(StartMiniAppSignInRequest|array $request, array $headers = []): StartMiniAppSignInResponse
    {
        return $this->callUnary('StartMiniAppSignIn', $request, StartMiniAppSignInRequest::class, StartMiniAppSignInResponse::class, $headers);
    }
}
