// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.identity.v1

import tokuly.identity.v1.Identity
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.identity.v1.AccountService`.
 *
 * All 26 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AccountServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.identity.v1.AccountService"
  }

  /** Connect unary RPC `tokuly.identity.v1.AccountService/GetMe`. */
  public suspend fun getMe(
    request: Identity.GetMeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetMeResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/GetMe",
    request = request,
    responseDefault = Identity.GetMeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/UpdateProfile`. */
  public suspend fun updateProfile(
    request: Identity.UpdateProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.UpdateProfileResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/UpdateProfile",
    request = request,
    responseDefault = Identity.UpdateProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/SetStatus`. */
  public suspend fun setStatus(
    request: Identity.SetStatusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.SetStatusResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/SetStatus",
    request = request,
    responseDefault = Identity.SetStatusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/GetSettings`. */
  public suspend fun getSettings(
    request: Identity.GetSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetSettingsResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/GetSettings",
    request = request,
    responseDefault = Identity.GetSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/UpdateSettings`. */
  public suspend fun updateSettings(
    request: Identity.UpdateSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.UpdateSettingsResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/UpdateSettings",
    request = request,
    responseDefault = Identity.UpdateSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/SetBirthdate`. */
  public suspend fun setBirthdate(
    request: Identity.SetBirthdateRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.SetBirthdateResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/SetBirthdate",
    request = request,
    responseDefault = Identity.SetBirthdateResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ChangePassword`. */
  public suspend fun changePassword(
    request: Identity.ChangePasswordRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ChangePasswordResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ChangePassword",
    request = request,
    responseDefault = Identity.ChangePasswordResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ChangeEmail`. */
  public suspend fun changeEmail(
    request: Identity.ChangeEmailRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ChangeEmailResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ChangeEmail",
    request = request,
    responseDefault = Identity.ChangeEmailResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ListSessions`. */
  public suspend fun listSessions(
    request: Identity.ListSessionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListSessionsResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ListSessions",
    request = request,
    responseDefault = Identity.ListSessionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/RevokeSession`. */
  public suspend fun revokeSession(
    request: Identity.RevokeSessionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RevokeSessionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/RevokeSession",
    request = request,
    responseDefault = Identity.RevokeSessionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ListPasskeys`. */
  public suspend fun listPasskeys(
    request: Identity.ListPasskeysRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListPasskeysResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ListPasskeys",
    request = request,
    responseDefault = Identity.ListPasskeysResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/DeletePasskey`. */
  public suspend fun deletePasskey(
    request: Identity.DeletePasskeyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.DeletePasskeyResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/DeletePasskey",
    request = request,
    responseDefault = Identity.DeletePasskeyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/BeginTotpSetup`. */
  public suspend fun beginTotpSetup(
    request: Identity.BeginTotpSetupRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.BeginTotpSetupResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/BeginTotpSetup",
    request = request,
    responseDefault = Identity.BeginTotpSetupResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/EnableTotp`. */
  public suspend fun enableTotp(
    request: Identity.EnableTotpRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.EnableTotpResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/EnableTotp",
    request = request,
    responseDefault = Identity.EnableTotpResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/DisableTotp`. */
  public suspend fun disableTotp(
    request: Identity.DisableTotpRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.DisableTotpResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/DisableTotp",
    request = request,
    responseDefault = Identity.DisableTotpResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ListSecurityEvents`. */
  public suspend fun listSecurityEvents(
    request: Identity.ListSecurityEventsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListSecurityEventsResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ListSecurityEvents",
    request = request,
    responseDefault = Identity.ListSecurityEventsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/RequestAccountDeletion`. */
  public suspend fun requestAccountDeletion(
    request: Identity.RequestAccountDeletionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RequestAccountDeletionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/RequestAccountDeletion",
    request = request,
    responseDefault = Identity.RequestAccountDeletionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/CancelAccountDeletion`. */
  public suspend fun cancelAccountDeletion(
    request: Identity.CancelAccountDeletionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.CancelAccountDeletionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/CancelAccountDeletion",
    request = request,
    responseDefault = Identity.CancelAccountDeletionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/RequestDataExport`. */
  public suspend fun requestDataExport(
    request: Identity.RequestDataExportRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RequestDataExportResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/RequestDataExport",
    request = request,
    responseDefault = Identity.RequestDataExportResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/ListConnections`. */
  public suspend fun listConnections(
    request: Identity.ListConnectionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListConnectionsResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/ListConnections",
    request = request,
    responseDefault = Identity.ListConnectionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/BeginConnection`. */
  public suspend fun beginConnection(
    request: Identity.BeginConnectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.BeginConnectionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/BeginConnection",
    request = request,
    responseDefault = Identity.BeginConnectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/FinishConnection`. */
  public suspend fun finishConnection(
    request: Identity.FinishConnectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.FinishConnectionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/FinishConnection",
    request = request,
    responseDefault = Identity.FinishConnectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/DeleteConnection`. */
  public suspend fun deleteConnection(
    request: Identity.DeleteConnectionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.DeleteConnectionResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/DeleteConnection",
    request = request,
    responseDefault = Identity.DeleteConnectionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/UpdateProfileExtras`. */
  public suspend fun updateProfileExtras(
    request: Identity.UpdateProfileExtrasRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.UpdateProfileExtrasResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/UpdateProfileExtras",
    request = request,
    responseDefault = Identity.UpdateProfileExtrasResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/PinSong`. */
  public suspend fun pinSong(
    request: Identity.PinSongRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.PinSongResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/PinSong",
    request = request,
    responseDefault = Identity.PinSongResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AccountService/RecheckProfileLinks`. */
  public suspend fun recheckProfileLinks(
    request: Identity.RecheckProfileLinksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RecheckProfileLinksResponse = transport.unary(
    path = "/tokuly.identity.v1.AccountService/RecheckProfileLinks",
    request = request,
    responseDefault = Identity.RecheckProfileLinksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
