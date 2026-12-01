// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.QuestAdminService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class QuestAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.QuestAdminService"
  }

  /** Connect unary RPC `tokuly.quest.v1.QuestAdminService/AwardBadge`. */
  public suspend fun awardBadge(
    request: Quest.AwardBadgeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.AwardBadgeResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestAdminService/AwardBadge",
    request = request,
    responseDefault = Quest.AwardBadgeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestAdminService/RevokeBadge`. */
  public suspend fun revokeBadge(
    request: Quest.RevokeBadgeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.RevokeBadgeResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestAdminService/RevokeBadge",
    request = request,
    responseDefault = Quest.RevokeBadgeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.QuestAdminService/ListBadgeActions`. */
  public suspend fun listBadgeActions(
    request: Quest.ListBadgeActionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListBadgeActionsResponse = transport.unary(
    path = "/tokuly.quest.v1.QuestAdminService/ListBadgeActions",
    request = request,
    responseDefault = Quest.ListBadgeActionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
