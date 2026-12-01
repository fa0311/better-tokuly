// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.plans.v1

import tokuly.plans.v1.Plans
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.plans.v1.FreeService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FreeServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.plans.v1.FreeService"
  }

  /** Connect unary RPC `tokuly.plans.v1.FreeService/SetFreeStatus`. */
  public suspend fun setFreeStatus(
    request: Plans.SetFreeStatusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.SetFreeStatusResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/SetFreeStatus",
    request = request,
    responseDefault = Plans.SetFreeStatusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/ClearFreeStatus`. */
  public suspend fun clearFreeStatus(
    request: Plans.ClearFreeStatusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ClearFreeStatusResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/ClearFreeStatus",
    request = request,
    responseDefault = Plans.ClearFreeStatusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/GetFreeStatus`. */
  public suspend fun getFreeStatus(
    request: Plans.GetFreeStatusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetFreeStatusResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/GetFreeStatus",
    request = request,
    responseDefault = Plans.GetFreeStatusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/ListFreeFriends`. */
  public suspend fun listFreeFriends(
    request: Plans.ListFreeFriendsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListFreeFriendsResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/ListFreeFriends",
    request = request,
    responseDefault = Plans.ListFreeFriendsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/AnswerFreeStatus`. */
  public suspend fun answerFreeStatus(
    request: Plans.AnswerFreeStatusRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.AnswerFreeStatusResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/AnswerFreeStatus",
    request = request,
    responseDefault = Plans.AnswerFreeStatusResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/ListFreeAnswers`. */
  public suspend fun listFreeAnswers(
    request: Plans.ListFreeAnswersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListFreeAnswersResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/ListFreeAnswers",
    request = request,
    responseDefault = Plans.ListFreeAnswersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/SetFreeAlert`. */
  public suspend fun setFreeAlert(
    request: Plans.SetFreeAlertRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.SetFreeAlertResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/SetFreeAlert",
    request = request,
    responseDefault = Plans.SetFreeAlertResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.plans.v1.FreeService/ListFreeAlerts`. */
  public suspend fun listFreeAlerts(
    request: Plans.ListFreeAlertsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.ListFreeAlertsResponse = transport.unary(
    path = "/tokuly.plans.v1.FreeService/ListFreeAlerts",
    request = request,
    responseDefault = Plans.ListFreeAlertsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
