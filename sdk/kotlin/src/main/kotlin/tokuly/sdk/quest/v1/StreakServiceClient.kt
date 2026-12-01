// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.StreakService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StreakServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.StreakService"
  }

  /** Connect unary RPC `tokuly.quest.v1.StreakService/ListStreaks`. */
  public suspend fun listStreaks(
    request: Quest.ListStreaksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListStreaksResponse = transport.unary(
    path = "/tokuly.quest.v1.StreakService/ListStreaks",
    request = request,
    responseDefault = Quest.ListStreaksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.StreakService/GetStreak`. */
  public suspend fun getStreak(
    request: Quest.GetStreakRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetStreakResponse = transport.unary(
    path = "/tokuly.quest.v1.StreakService/GetStreak",
    request = request,
    responseDefault = Quest.GetStreakResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.StreakService/RestoreStreak`. */
  public suspend fun restoreStreak(
    request: Quest.RestoreStreakRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.RestoreStreakResponse = transport.unary(
    path = "/tokuly.quest.v1.StreakService/RestoreStreak",
    request = request,
    responseDefault = Quest.RestoreStreakResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
