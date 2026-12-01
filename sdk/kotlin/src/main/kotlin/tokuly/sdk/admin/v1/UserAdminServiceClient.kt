// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.UserAdminService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class UserAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.UserAdminService"
  }

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/SearchUsers`. */
  public suspend fun searchUsers(
    request: Admin.SearchUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.SearchUsersResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/SearchUsers",
    request = request,
    responseDefault = Admin.SearchUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/GetUser`. */
  public suspend fun getUser(
    request: Admin.GetUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetUserResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/GetUser",
    request = request,
    responseDefault = Admin.GetUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/WarnUser`. */
  public suspend fun warnUser(
    request: Admin.WarnUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.WarnUserResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/WarnUser",
    request = request,
    responseDefault = Admin.WarnUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/SuspendUser`. */
  public suspend fun suspendUser(
    request: Admin.SuspendUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.SuspendUserResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/SuspendUser",
    request = request,
    responseDefault = Admin.SuspendUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/UnsuspendUser`. */
  public suspend fun unsuspendUser(
    request: Admin.UnsuspendUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.UnsuspendUserResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/UnsuspendUser",
    request = request,
    responseDefault = Admin.UnsuspendUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/SetUserVerified`. */
  public suspend fun setUserVerified(
    request: Admin.SetUserVerifiedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.SetUserVerifiedResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/SetUserVerified",
    request = request,
    responseDefault = Admin.SetUserVerifiedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/SetUserRoles`. */
  public suspend fun setUserRoles(
    request: Admin.SetUserRolesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.SetUserRolesResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/SetUserRoles",
    request = request,
    responseDefault = Admin.SetUserRolesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.UserAdminService/RevokeUserSessions`. */
  public suspend fun revokeUserSessions(
    request: Admin.RevokeUserSessionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.RevokeUserSessionsResponse = transport.unary(
    path = "/tokuly.admin.v1.UserAdminService/RevokeUserSessions",
    request = request,
    responseDefault = Admin.RevokeUserSessionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
