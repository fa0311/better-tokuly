// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.BadgeService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class BadgeServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.BadgeService"
  }

  /** Connect unary RPC `tokuly.quest.v1.BadgeService/ListBadgeCatalog`. */
  public suspend fun listBadgeCatalog(
    request: Quest.ListBadgeCatalogRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListBadgeCatalogResponse = transport.unary(
    path = "/tokuly.quest.v1.BadgeService/ListBadgeCatalog",
    request = request,
    responseDefault = Quest.ListBadgeCatalogResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.BadgeService/GetBadge`. */
  public suspend fun getBadge(
    request: Quest.GetBadgeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetBadgeResponse = transport.unary(
    path = "/tokuly.quest.v1.BadgeService/GetBadge",
    request = request,
    responseDefault = Quest.GetBadgeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.BadgeService/ListUserBadges`. */
  public suspend fun listUserBadges(
    request: Quest.ListUserBadgesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListUserBadgesResponse = transport.unary(
    path = "/tokuly.quest.v1.BadgeService/ListUserBadges",
    request = request,
    responseDefault = Quest.ListUserBadgesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.BadgeService/SetShowcase`. */
  public suspend fun setShowcase(
    request: Quest.SetShowcaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.SetShowcaseResponse = transport.unary(
    path = "/tokuly.quest.v1.BadgeService/SetShowcase",
    request = request,
    responseDefault = Quest.SetShowcaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.BadgeService/SetTitle`. */
  public suspend fun setTitle(
    request: Quest.SetTitleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.SetTitleResponse = transport.unary(
    path = "/tokuly.quest.v1.BadgeService/SetTitle",
    request = request,
    responseDefault = Quest.SetTitleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
