// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.community.v1

import tokuly.community.v1.CommunityOuterClass
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.community.v1.CommunityBoardService`.
 *
 * All 24 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CommunityBoardServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.community.v1.CommunityBoardService"
  }

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/CreateChannel`. */
  public suspend fun createChannel(
    request: CommunityOuterClass.CreateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateChannelResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/CreateChannel",
    request = request,
    responseDefault = CommunityOuterClass.CreateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/UpdateChannel`. */
  public suspend fun updateChannel(
    request: CommunityOuterClass.UpdateChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateChannelResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/UpdateChannel",
    request = request,
    responseDefault = CommunityOuterClass.UpdateChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/DeleteChannel`. */
  public suspend fun deleteChannel(
    request: CommunityOuterClass.DeleteChannelRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.DeleteChannelResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/DeleteChannel",
    request = request,
    responseDefault = CommunityOuterClass.DeleteChannelResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ReorderChannels`. */
  public suspend fun reorderChannels(
    request: CommunityOuterClass.ReorderChannelsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ReorderChannelsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ReorderChannels",
    request = request,
    responseDefault = CommunityOuterClass.ReorderChannelsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ListChannels`. */
  public suspend fun listChannels(
    request: CommunityOuterClass.ListChannelsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListChannelsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ListChannels",
    request = request,
    responseDefault = CommunityOuterClass.ListChannelsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/CreateThread`. */
  public suspend fun createThread(
    request: CommunityOuterClass.CreateThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/CreateThread",
    request = request,
    responseDefault = CommunityOuterClass.CreateThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/GetThread`. */
  public suspend fun getThread(
    request: CommunityOuterClass.GetThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/GetThread",
    request = request,
    responseDefault = CommunityOuterClass.GetThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/UpdateThread`. */
  public suspend fun updateThread(
    request: CommunityOuterClass.UpdateThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/UpdateThread",
    request = request,
    responseDefault = CommunityOuterClass.UpdateThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/DeleteThread`. */
  public suspend fun deleteThread(
    request: CommunityOuterClass.DeleteThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.DeleteThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/DeleteThread",
    request = request,
    responseDefault = CommunityOuterClass.DeleteThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ListThreads`. */
  public suspend fun listThreads(
    request: CommunityOuterClass.ListThreadsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListThreadsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ListThreads",
    request = request,
    responseDefault = CommunityOuterClass.ListThreadsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ListAnnouncements`. */
  public suspend fun listAnnouncements(
    request: CommunityOuterClass.ListAnnouncementsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListAnnouncementsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ListAnnouncements",
    request = request,
    responseDefault = CommunityOuterClass.ListAnnouncementsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ListFollowedThreads`. */
  public suspend fun listFollowedThreads(
    request: CommunityOuterClass.ListFollowedThreadsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListFollowedThreadsResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ListFollowedThreads",
    request = request,
    responseDefault = CommunityOuterClass.ListFollowedThreadsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/PinThread`. */
  public suspend fun pinThread(
    request: CommunityOuterClass.PinThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.PinThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/PinThread",
    request = request,
    responseDefault = CommunityOuterClass.PinThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/LockThread`. */
  public suspend fun lockThread(
    request: CommunityOuterClass.LockThreadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.LockThreadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/LockThread",
    request = request,
    responseDefault = CommunityOuterClass.LockThreadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/SetAnnouncement`. */
  public suspend fun setAnnouncement(
    request: CommunityOuterClass.SetAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.SetAnnouncementResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/SetAnnouncement",
    request = request,
    responseDefault = CommunityOuterClass.SetAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/SetThreadFollow`. */
  public suspend fun setThreadFollow(
    request: CommunityOuterClass.SetThreadFollowRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.SetThreadFollowResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/SetThreadFollow",
    request = request,
    responseDefault = CommunityOuterClass.SetThreadFollowResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/MarkRead`. */
  public suspend fun markRead(
    request: CommunityOuterClass.MarkReadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.MarkReadResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/MarkRead",
    request = request,
    responseDefault = CommunityOuterClass.MarkReadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/VotePoll`. */
  public suspend fun votePoll(
    request: CommunityOuterClass.VotePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.VotePollResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/VotePoll",
    request = request,
    responseDefault = CommunityOuterClass.VotePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ClosePoll`. */
  public suspend fun closePoll(
    request: CommunityOuterClass.ClosePollRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ClosePollResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ClosePoll",
    request = request,
    responseDefault = CommunityOuterClass.ClosePollResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/CreateReply`. */
  public suspend fun createReply(
    request: CommunityOuterClass.CreateReplyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.CreateReplyResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/CreateReply",
    request = request,
    responseDefault = CommunityOuterClass.CreateReplyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/GetReply`. */
  public suspend fun getReply(
    request: CommunityOuterClass.GetReplyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.GetReplyResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/GetReply",
    request = request,
    responseDefault = CommunityOuterClass.GetReplyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/UpdateReply`. */
  public suspend fun updateReply(
    request: CommunityOuterClass.UpdateReplyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.UpdateReplyResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/UpdateReply",
    request = request,
    responseDefault = CommunityOuterClass.UpdateReplyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/DeleteReply`. */
  public suspend fun deleteReply(
    request: CommunityOuterClass.DeleteReplyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.DeleteReplyResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/DeleteReply",
    request = request,
    responseDefault = CommunityOuterClass.DeleteReplyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.community.v1.CommunityBoardService/ListReplies`. */
  public suspend fun listReplies(
    request: CommunityOuterClass.ListRepliesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): CommunityOuterClass.ListRepliesResponse = transport.unary(
    path = "/tokuly.community.v1.CommunityBoardService/ListReplies",
    request = request,
    responseDefault = CommunityOuterClass.ListRepliesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
