<?php

declare(strict_types=1);

namespace Tokuly\Sdk\Client\Admin\V1;

// Generated from Tokuly protobuf descriptors (sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289, generator v1.0.0). DO NOT EDIT.
// Regenerate with: php tools/generate.php

use Tokuly\Sdk\Generated\Admin\V1\GetUserRequest;
use Tokuly\Sdk\Generated\Admin\V1\GetUserResponse;
use Tokuly\Sdk\Generated\Admin\V1\RevokeUserSessionsRequest;
use Tokuly\Sdk\Generated\Admin\V1\RevokeUserSessionsResponse;
use Tokuly\Sdk\Generated\Admin\V1\SearchUsersRequest;
use Tokuly\Sdk\Generated\Admin\V1\SearchUsersResponse;
use Tokuly\Sdk\Generated\Admin\V1\SetUserRolesRequest;
use Tokuly\Sdk\Generated\Admin\V1\SetUserRolesResponse;
use Tokuly\Sdk\Generated\Admin\V1\SetUserVerifiedRequest;
use Tokuly\Sdk\Generated\Admin\V1\SetUserVerifiedResponse;
use Tokuly\Sdk\Generated\Admin\V1\SuspendUserRequest;
use Tokuly\Sdk\Generated\Admin\V1\SuspendUserResponse;
use Tokuly\Sdk\Generated\Admin\V1\UnsuspendUserRequest;
use Tokuly\Sdk\Generated\Admin\V1\UnsuspendUserResponse;
use Tokuly\Sdk\Generated\Admin\V1\WarnUserRequest;
use Tokuly\Sdk\Generated\Admin\V1\WarnUserResponse;

use Tokuly\Sdk\Client\ServiceClient;

/**
 * Typed client for service `tokuly.admin.v1.UserAdminService`.
 */
final class UserAdminServiceClient extends ServiceClient
{
    public const SERVICE_NAME = 'tokuly.admin.v1.UserAdminService';

    /** @var array<string, array{kind: string, path: string, request: class-string<\Tokuly\Sdk\Message>, response: class-string<\Tokuly\Sdk\Message>}> */
    public const METHODS = [
        'SearchUsers' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/SearchUsers', 'request' => SearchUsersRequest::class, 'response' => SearchUsersResponse::class],
        'GetUser' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/GetUser', 'request' => GetUserRequest::class, 'response' => GetUserResponse::class],
        'WarnUser' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/WarnUser', 'request' => WarnUserRequest::class, 'response' => WarnUserResponse::class],
        'SuspendUser' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/SuspendUser', 'request' => SuspendUserRequest::class, 'response' => SuspendUserResponse::class],
        'UnsuspendUser' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/UnsuspendUser', 'request' => UnsuspendUserRequest::class, 'response' => UnsuspendUserResponse::class],
        'SetUserVerified' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/SetUserVerified', 'request' => SetUserVerifiedRequest::class, 'response' => SetUserVerifiedResponse::class],
        'SetUserRoles' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/SetUserRoles', 'request' => SetUserRolesRequest::class, 'response' => SetUserRolesResponse::class],
        'RevokeUserSessions' => ['kind' => 'unary', 'path' => '/tokuly.admin.v1.UserAdminService/RevokeUserSessions', 'request' => RevokeUserSessionsRequest::class, 'response' => RevokeUserSessionsResponse::class],
    ];

    /**
     * @param SearchUsersRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function searchUsers(SearchUsersRequest|array $request, array $headers = []): SearchUsersResponse
    {
        return $this->callUnary('SearchUsers', $request, SearchUsersRequest::class, SearchUsersResponse::class, $headers);
    }

    /**
     * @param GetUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function getUser(GetUserRequest|array $request, array $headers = []): GetUserResponse
    {
        return $this->callUnary('GetUser', $request, GetUserRequest::class, GetUserResponse::class, $headers);
    }

    /**
     * @param WarnUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function warnUser(WarnUserRequest|array $request, array $headers = []): WarnUserResponse
    {
        return $this->callUnary('WarnUser', $request, WarnUserRequest::class, WarnUserResponse::class, $headers);
    }

    /**
     * @param SuspendUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function suspendUser(SuspendUserRequest|array $request, array $headers = []): SuspendUserResponse
    {
        return $this->callUnary('SuspendUser', $request, SuspendUserRequest::class, SuspendUserResponse::class, $headers);
    }

    /**
     * @param UnsuspendUserRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function unsuspendUser(UnsuspendUserRequest|array $request, array $headers = []): UnsuspendUserResponse
    {
        return $this->callUnary('UnsuspendUser', $request, UnsuspendUserRequest::class, UnsuspendUserResponse::class, $headers);
    }

    /**
     * @param SetUserVerifiedRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setUserVerified(SetUserVerifiedRequest|array $request, array $headers = []): SetUserVerifiedResponse
    {
        return $this->callUnary('SetUserVerified', $request, SetUserVerifiedRequest::class, SetUserVerifiedResponse::class, $headers);
    }

    /**
     * @param SetUserRolesRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function setUserRoles(SetUserRolesRequest|array $request, array $headers = []): SetUserRolesResponse
    {
        return $this->callUnary('SetUserRoles', $request, SetUserRolesRequest::class, SetUserRolesResponse::class, $headers);
    }

    /**
     * @param RevokeUserSessionsRequest|array<string,mixed> $request
     * @param array<string,string> $headers
     */
    public function revokeUserSessions(RevokeUserSessionsRequest|array $request, array $headers = []): RevokeUserSessionsResponse
    {
        return $this->callUnary('RevokeUserSessions', $request, RevokeUserSessionsRequest::class, RevokeUserSessionsResponse::class, $headers);
    }
}
