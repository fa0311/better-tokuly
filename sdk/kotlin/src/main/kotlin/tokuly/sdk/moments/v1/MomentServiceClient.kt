// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.moments.v1

import tokuly.moments.v1.Moments
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.moments.v1.MomentService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MomentServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.moments.v1.MomentService"
  }

  /** Connect unary RPC `tokuly.moments.v1.MomentService/GetToday`. */
  public suspend fun getToday(
    request: Moments.GetTodayRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.GetTodayResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/GetToday",
    request = request,
    responseDefault = Moments.GetTodayResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/PostMoment`. */
  public suspend fun postMoment(
    request: Moments.PostMomentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.PostMomentResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/PostMoment",
    request = request,
    responseDefault = Moments.PostMomentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/DeleteMoment`. */
  public suspend fun deleteMoment(
    request: Moments.DeleteMomentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.DeleteMomentResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/DeleteMoment",
    request = request,
    responseDefault = Moments.DeleteMomentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/GetMoment`. */
  public suspend fun getMoment(
    request: Moments.GetMomentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.GetMomentResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/GetMoment",
    request = request,
    responseDefault = Moments.GetMomentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/ListFriendMoments`. */
  public suspend fun listFriendMoments(
    request: Moments.ListFriendMomentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ListFriendMomentsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/ListFriendMoments",
    request = request,
    responseDefault = Moments.ListFriendMomentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/ListMapMoments`. */
  public suspend fun listMapMoments(
    request: Moments.ListMapMomentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.ListMapMomentsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/ListMapMoments",
    request = request,
    responseDefault = Moments.ListMapMomentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/GetCalendar`. */
  public suspend fun getCalendar(
    request: Moments.GetCalendarRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.GetCalendarResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/GetCalendar",
    request = request,
    responseDefault = Moments.GetCalendarResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/GetMomentSettings`. */
  public suspend fun getMomentSettings(
    request: Moments.GetMomentSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.GetMomentSettingsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/GetMomentSettings",
    request = request,
    responseDefault = Moments.GetMomentSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.moments.v1.MomentService/UpdateMomentSettings`. */
  public suspend fun updateMomentSettings(
    request: Moments.UpdateMomentSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Moments.UpdateMomentSettingsResponse = transport.unary(
    path = "/tokuly.moments.v1.MomentService/UpdateMomentSettings",
    request = request,
    responseDefault = Moments.UpdateMomentSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
