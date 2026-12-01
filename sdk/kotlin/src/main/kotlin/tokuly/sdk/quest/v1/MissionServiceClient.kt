// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.quest.v1

import tokuly.quest.v1.Quest
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.quest.v1.MissionService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MissionServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.quest.v1.MissionService"
  }

  /** Connect unary RPC `tokuly.quest.v1.MissionService/ListMissions`. */
  public suspend fun listMissions(
    request: Quest.ListMissionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ListMissionsResponse = transport.unary(
    path = "/tokuly.quest.v1.MissionService/ListMissions",
    request = request,
    responseDefault = Quest.ListMissionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.MissionService/ClaimMission`. */
  public suspend fun claimMission(
    request: Quest.ClaimMissionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.ClaimMissionResponse = transport.unary(
    path = "/tokuly.quest.v1.MissionService/ClaimMission",
    request = request,
    responseDefault = Quest.ClaimMissionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.quest.v1.MissionService/RerollMission`. */
  public suspend fun rerollMission(
    request: Quest.RerollMissionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Quest.RerollMissionResponse = transport.unary(
    path = "/tokuly.quest.v1.MissionService/RerollMission",
    request = request,
    responseDefault = Quest.RerollMissionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
