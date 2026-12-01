// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.identity.v1

import tokuly.identity.v1.Identity
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.identity.v1.AuthService`.
 *
 * All 22 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AuthServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.identity.v1.AuthService"
  }

  /** Connect unary RPC `tokuly.identity.v1.AuthService/SignUp`. */
  public suspend fun signUp(
    request: Identity.SignUpRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.AuthResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/SignUp",
    request = request,
    responseDefault = Identity.AuthResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/SignIn`. */
  public suspend fun signIn(
    request: Identity.SignInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.AuthResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/SignIn",
    request = request,
    responseDefault = Identity.AuthResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/RefreshToken`. */
  public suspend fun refreshToken(
    request: Identity.RefreshTokenRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.AuthResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/RefreshToken",
    request = request,
    responseDefault = Identity.AuthResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/SignOut`. */
  public suspend fun signOut(
    request: Identity.SignOutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.SignOutResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/SignOut",
    request = request,
    responseDefault = Identity.SignOutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/CheckHandle`. */
  public suspend fun checkHandle(
    request: Identity.CheckHandleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.CheckHandleResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/CheckHandle",
    request = request,
    responseDefault = Identity.CheckHandleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/GetAuthCapabilities`. */
  public suspend fun getAuthCapabilities(
    request: Identity.GetAuthCapabilitiesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetAuthCapabilitiesResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/GetAuthCapabilities",
    request = request,
    responseDefault = Identity.GetAuthCapabilitiesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/BeginPasskeyRegistration`. */
  public suspend fun beginPasskeyRegistration(
    request: Identity.BeginPasskeyRegistrationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.BeginPasskeyRegistrationResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/BeginPasskeyRegistration",
    request = request,
    responseDefault = Identity.BeginPasskeyRegistrationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/FinishPasskeyRegistration`. */
  public suspend fun finishPasskeyRegistration(
    request: Identity.FinishPasskeyRegistrationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.FinishPasskeyRegistrationResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/FinishPasskeyRegistration",
    request = request,
    responseDefault = Identity.FinishPasskeyRegistrationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/BeginPasskeySignIn`. */
  public suspend fun beginPasskeySignIn(
    request: Identity.BeginPasskeySignInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.BeginPasskeySignInResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/BeginPasskeySignIn",
    request = request,
    responseDefault = Identity.BeginPasskeySignInResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/FinishPasskeySignIn`. */
  public suspend fun finishPasskeySignIn(
    request: Identity.FinishPasskeySignInRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.AuthResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/FinishPasskeySignIn",
    request = request,
    responseDefault = Identity.AuthResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/RequestEmailVerification`. */
  public suspend fun requestEmailVerification(
    request: Identity.RequestEmailVerificationRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RequestEmailVerificationResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/RequestEmailVerification",
    request = request,
    responseDefault = Identity.RequestEmailVerificationResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/VerifyEmail`. */
  public suspend fun verifyEmail(
    request: Identity.VerifyEmailRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.VerifyEmailResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/VerifyEmail",
    request = request,
    responseDefault = Identity.VerifyEmailResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/RequestPasswordReset`. */
  public suspend fun requestPasswordReset(
    request: Identity.RequestPasswordResetRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RequestPasswordResetResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/RequestPasswordReset",
    request = request,
    responseDefault = Identity.RequestPasswordResetResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/ResetPassword`. */
  public suspend fun resetPassword(
    request: Identity.ResetPasswordRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ResetPasswordResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/ResetPassword",
    request = request,
    responseDefault = Identity.ResetPasswordResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/StartDeviceLogin`. */
  public suspend fun startDeviceLogin(
    request: Identity.StartDeviceLoginRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.StartDeviceLoginResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/StartDeviceLogin",
    request = request,
    responseDefault = Identity.StartDeviceLoginResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/PollDeviceLogin`. */
  public suspend fun pollDeviceLogin(
    request: Identity.PollDeviceLoginRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.PollDeviceLoginResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/PollDeviceLogin",
    request = request,
    responseDefault = Identity.PollDeviceLoginResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/GetDeviceLogin`. */
  public suspend fun getDeviceLogin(
    request: Identity.GetDeviceLoginRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.GetDeviceLoginResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/GetDeviceLogin",
    request = request,
    responseDefault = Identity.GetDeviceLoginResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/ApproveDeviceLogin`. */
  public suspend fun approveDeviceLogin(
    request: Identity.ApproveDeviceLoginRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ApproveDeviceLoginResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/ApproveDeviceLogin",
    request = request,
    responseDefault = Identity.ApproveDeviceLoginResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/ListDeviceAccounts`. */
  public suspend fun listDeviceAccounts(
    request: Identity.ListDeviceAccountsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.ListDeviceAccountsResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/ListDeviceAccounts",
    request = request,
    responseDefault = Identity.ListDeviceAccountsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/SwitchAccount`. */
  public suspend fun switchAccount(
    request: Identity.SwitchAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.AuthResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/SwitchAccount",
    request = request,
    responseDefault = Identity.AuthResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/RemoveDeviceAccount`. */
  public suspend fun removeDeviceAccount(
    request: Identity.RemoveDeviceAccountRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.RemoveDeviceAccountResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/RemoveDeviceAccount",
    request = request,
    responseDefault = Identity.RemoveDeviceAccountResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.identity.v1.AuthService/CreateWebHandoff`. */
  public suspend fun createWebHandoff(
    request: Identity.CreateWebHandoffRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Identity.CreateWebHandoffResponse = transport.unary(
    path = "/tokuly.identity.v1.AuthService/CreateWebHandoff",
    request = request,
    responseDefault = Identity.CreateWebHandoffResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
