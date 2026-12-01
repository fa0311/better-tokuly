// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.spaces.v1

import tokuly.sdk.ConnectTransport
import tokuly.spaces.v1.Spaces

/** Typed client for `tokuly.spaces.v1.HangoutService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class HangoutServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.spaces.v1.HangoutService"
  }

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/CreateHangout`. */
  public suspend fun createHangout(
    request: Spaces.CreateHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.CreateHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/CreateHangout",
    request = request,
    responseDefault = Spaces.CreateHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/UpdateHangout`. */
  public suspend fun updateHangout(
    request: Spaces.UpdateHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.UpdateHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/UpdateHangout",
    request = request,
    responseDefault = Spaces.UpdateHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/DeleteHangout`. */
  public suspend fun deleteHangout(
    request: Spaces.DeleteHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.DeleteHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/DeleteHangout",
    request = request,
    responseDefault = Spaces.DeleteHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/GetHangout`. */
  public suspend fun getHangout(
    request: Spaces.GetHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.GetHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/GetHangout",
    request = request,
    responseDefault = Spaces.GetHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/ListHangouts`. */
  public suspend fun listHangouts(
    request: Spaces.ListHangoutsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.ListHangoutsResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/ListHangouts",
    request = request,
    responseDefault = Spaces.ListHangoutsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/InviteToHangout`. */
  public suspend fun inviteToHangout(
    request: Spaces.InviteToHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.InviteToHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/InviteToHangout",
    request = request,
    responseDefault = Spaces.InviteToHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/RespondToHangoutInvite`. */
  public suspend fun respondToHangoutInvite(
    request: Spaces.RespondToHangoutInviteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.RespondToHangoutInviteResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/RespondToHangoutInvite",
    request = request,
    responseDefault = Spaces.RespondToHangoutInviteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/RemoveHangoutMember`. */
  public suspend fun removeHangoutMember(
    request: Spaces.RemoveHangoutMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.RemoveHangoutMemberResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/RemoveHangoutMember",
    request = request,
    responseDefault = Spaces.RemoveHangoutMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/QuitHangout`. */
  public suspend fun quitHangout(
    request: Spaces.QuitHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.QuitHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/QuitHangout",
    request = request,
    responseDefault = Spaces.QuitHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/TransferHangout`. */
  public suspend fun transferHangout(
    request: Spaces.TransferHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.TransferHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/TransferHangout",
    request = request,
    responseDefault = Spaces.TransferHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/SetHangoutMuted`. */
  public suspend fun setHangoutMuted(
    request: Spaces.SetHangoutMutedRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.SetHangoutMutedResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/SetHangoutMuted",
    request = request,
    responseDefault = Spaces.SetHangoutMutedResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/JoinHangout`. */
  public suspend fun joinHangout(
    request: Spaces.JoinHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.JoinHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/JoinHangout",
    request = request,
    responseDefault = Spaces.JoinHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.spaces.v1.HangoutService/LeaveHangout`. */
  public suspend fun leaveHangout(
    request: Spaces.LeaveHangoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Spaces.LeaveHangoutResponse = transport.unary(
    path = "/tokuly.spaces.v1.HangoutService/LeaveHangout",
    request = request,
    responseDefault = Spaces.LeaveHangoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
