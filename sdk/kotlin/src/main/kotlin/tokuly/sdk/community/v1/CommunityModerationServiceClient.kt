// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.community.v1

import tokuly.community.v1.CommunityOuterClass
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.community.v1.CommunityModerationService`.
 *
 * All 14 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommunityModerationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.community.v1.CommunityModerationService"
  }

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/RemoveMember`. */
  public suspend fun removeMember(
    request: CommunityOuterClass.RemoveMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.RemoveMemberResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/RemoveMember",
    request = request,
    responseDefault = CommunityOuterClass.RemoveMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/BanMember`. */
  public suspend fun banMember(
    request: CommunityOuterClass.BanMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.BanMemberResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/BanMember",
    request = request,
    responseDefault = CommunityOuterClass.BanMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/UnbanMember`. */
  public suspend fun unbanMember(
    request: CommunityOuterClass.UnbanMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UnbanMemberResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/UnbanMember",
    request = request,
    responseDefault = CommunityOuterClass.UnbanMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/ListBans`. */
  public suspend fun listBans(
    request: CommunityOuterClass.ListBansRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListBansResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/ListBans",
    request = request,
    responseDefault = CommunityOuterClass.ListBansResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/TimeoutMember`. */
  public suspend fun timeoutMember(
    request: CommunityOuterClass.TimeoutMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.TimeoutMemberResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/TimeoutMember",
    request = request,
    responseDefault = CommunityOuterClass.TimeoutMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/ClearTimeout`. */
  public suspend fun clearTimeout(
    request: CommunityOuterClass.ClearTimeoutRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ClearTimeoutResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/ClearTimeout",
    request = request,
    responseDefault = CommunityOuterClass.ClearTimeoutResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/GetSafetySettings`. */
  public suspend fun getSafetySettings(
    request: CommunityOuterClass.GetSafetySettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetSafetySettingsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/GetSafetySettings",
    request = request,
    responseDefault = CommunityOuterClass.GetSafetySettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/UpdateSafetySettings`. */
  public suspend fun updateSafetySettings(
    request: CommunityOuterClass.UpdateSafetySettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateSafetySettingsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/UpdateSafetySettings",
    request = request,
    responseDefault = CommunityOuterClass.UpdateSafetySettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/SetSlowMode`. */
  public suspend fun setSlowMode(
    request: CommunityOuterClass.SetSlowModeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.SetSlowModeResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/SetSlowMode",
    request = request,
    responseDefault = CommunityOuterClass.SetSlowModeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/ListReviewQueue`. */
  public suspend fun listReviewQueue(
    request: CommunityOuterClass.ListReviewQueueRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListReviewQueueResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/ListReviewQueue",
    request = request,
    responseDefault = CommunityOuterClass.ListReviewQueueResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/ReviewPost`. */
  public suspend fun reviewPost(
    request: CommunityOuterClass.ReviewPostRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ReviewPostResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/ReviewPost",
    request = request,
    responseDefault = CommunityOuterClass.ReviewPostResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/RevealAuthor`. */
  public suspend fun revealAuthor(
    request: CommunityOuterClass.RevealAuthorRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.RevealAuthorResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/RevealAuthor",
    request = request,
    responseDefault = CommunityOuterClass.RevealAuthorResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/GetContentHistory`. */
  public suspend fun getContentHistory(
    request: CommunityOuterClass.GetContentHistoryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetContentHistoryResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/GetContentHistory",
    request = request,
    responseDefault = CommunityOuterClass.GetContentHistoryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityModerationService/ListModerationLog`. */
  public suspend fun listModerationLog(
    request: CommunityOuterClass.ListModerationLogRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListModerationLogResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityModerationService/ListModerationLog",
    request = request,
    responseDefault = CommunityOuterClass.ListModerationLogResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
