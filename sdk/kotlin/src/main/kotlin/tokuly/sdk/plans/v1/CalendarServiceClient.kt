// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.plans.v1

import tokuly.plans.v1.Plans
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.plans.v1.CalendarService`.
 *
 * All 1 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CalendarServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.plans.v1.CalendarService"
  }

  /** Connect unary RPC `tokuly.plans.v1.CalendarService/GetCalendar`. */
  public suspend fun getCalendar(
    request: Plans.GetCalendarRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Plans.GetCalendarResponse = transport.unary(
    path = "/tokuly.plans.v1.CalendarService/GetCalendar",
    request = request,
    responseDefault = Plans.GetCalendarResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
