// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.QuestService`.
 *
 * All 6 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class QuestServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.QuestService"
  }

  /** Connect unary RPC `tokuly.quest.v1.QuestService/GetProgress`. */
  public suspend fun getProgress(
    request: Quest.GetProgressRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetProgressResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/GetProgress",
    request = request,
    responseDefault = Quest.GetProgressResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestService/ListXpHistory`. */
  public suspend fun listXpHistory(
    request: Quest.ListXpHistoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListXpHistoryResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/ListXpHistory",
    request = request,
    responseDefault = Quest.ListXpHistoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestService/ListEarningRules`. */
  public suspend fun listEarningRules(
    request: Quest.ListEarningRulesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListEarningRulesResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/ListEarningRules",
    request = request,
    responseDefault = Quest.ListEarningRulesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestService/GetProfile`. */
  public suspend fun getProfile(
    request: Quest.GetProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetProfileResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/GetProfile",
    request = request,
    responseDefault = Quest.GetProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestService/GetPreferences`. */
  public suspend fun getPreferences(
    request: Quest.GetPreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetPreferencesResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/GetPreferences",
    request = request,
    responseDefault = Quest.GetPreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestService/UpdatePreferences`. */
  public suspend fun updatePreferences(
    request: Quest.UpdatePreferencesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.UpdatePreferencesResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestService/UpdatePreferences",
    request = request,
    responseDefault = Quest.UpdatePreferencesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
