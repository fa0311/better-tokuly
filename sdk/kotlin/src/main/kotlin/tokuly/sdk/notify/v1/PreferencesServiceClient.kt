// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.notify.v1

import tokuly.notify.v1.Notify
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.notify.v1.PreferencesService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class PreferencesServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.notify.v1.PreferencesService"
  }

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/GetPreferences`. */
  public suspend fun getPreferences(
    request: Notify.GetPreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.GetPreferencesResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/GetPreferences",
    request = request,
    responseDefault = Notify.GetPreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/UpdatePreferences`. */
  public suspend fun updatePreferences(
    request: Notify.UpdatePreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.UpdatePreferencesResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/UpdatePreferences",
    request = request,
    responseDefault = Notify.UpdatePreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/PausePush`. */
  public suspend fun pausePush(
    request: Notify.PausePushRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.PausePushResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/PausePush",
    request = request,
    responseDefault = Notify.PausePushResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/ResumePush`. */
  public suspend fun resumePush(
    request: Notify.ResumePushRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.ResumePushResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/ResumePush",
    request = request,
    responseDefault = Notify.ResumePushResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/MuteUser`. */
  public suspend fun muteUser(
    request: Notify.MuteUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.MuteUserResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/MuteUser",
    request = request,
    responseDefault = Notify.MuteUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/UnmuteUser`. */
  public suspend fun unmuteUser(
    request: Notify.UnmuteUserRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.UnmuteUserResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/UnmuteUser",
    request = request,
    responseDefault = Notify.UnmuteUserResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.notify.v1.PreferencesService/ListMutedUsers`. */
  public suspend fun listMutedUsers(
    request: Notify.ListMutedUsersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Notify.ListMutedUsersResponse = transport.unary(
    path = "/tokuly.notify.v1.PreferencesService/ListMutedUsers",
    request = request,
    responseDefault = Notify.ListMutedUsersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
