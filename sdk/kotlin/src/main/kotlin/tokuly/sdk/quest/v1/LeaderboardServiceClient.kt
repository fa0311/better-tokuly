// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.LeaderboardService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class LeaderboardServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.LeaderboardService"
  }

  /** Connect unary RPC `tokuly.quest.v1.LeaderboardService/ListLeaderboards`. */
  public suspend fun listLeaderboards(
    request: Quest.ListLeaderboardsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListLeaderboardsResponse = transport.unary(
    path = "/tokuly.quest.v1.LeaderboardService/ListLeaderboards",
    request = request,
    responseDefault = Quest.ListLeaderboardsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.LeaderboardService/GetLeaderboard`. */
  public suspend fun getLeaderboard(
    request: Quest.GetLeaderboardRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetLeaderboardResponse = transport.unary(
    path = "/tokuly.quest.v1.LeaderboardService/GetLeaderboard",
    request = request,
    responseDefault = Quest.GetLeaderboardResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.LeaderboardService/GetSeason`. */
  public suspend fun getSeason(
    request: Quest.GetSeasonRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.GetSeasonResponse = transport.unary(
    path = "/tokuly.quest.v1.LeaderboardService/GetSeason",
    request = request,
    responseDefault = Quest.GetSeasonResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.LeaderboardService/ListSeasonResults`. */
  public suspend fun listSeasonResults(
    request: Quest.ListSeasonResultsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListSeasonResultsResponse = transport.unary(
    path = "/tokuly.quest.v1.LeaderboardService/ListSeasonResults",
    request = request,
    responseDefault = Quest.ListSeasonResultsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
