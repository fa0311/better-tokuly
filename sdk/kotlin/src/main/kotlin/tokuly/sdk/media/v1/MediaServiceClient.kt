// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.media.v1

import kotlinx.coroutines.flow.Flow
import tokuly.media.v1.Media
import tokuly.sdk.ConnectTransport
import tokuly.sdk.StreamEnd

/** Typed client for `tokuly.media.v1.MediaService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class MediaServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.media.v1.MediaService"
  }

  /** Connect unary RPC `tokuly.media.v1.MediaService/CreateUpload`. */
  public suspend fun createUpload(
    request: Media.CreateUploadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.CreateUploadResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/CreateUpload",
    request = request,
    responseDefault = Media.CreateUploadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/GetUploadParts`. */
  public suspend fun getUploadParts(
    request: Media.GetUploadPartsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.GetUploadPartsResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/GetUploadParts",
    request = request,
    responseDefault = Media.GetUploadPartsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/CompleteUpload`. */
  public suspend fun completeUpload(
    request: Media.CompleteUploadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.CompleteUploadResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/CompleteUpload",
    request = request,
    responseDefault = Media.CompleteUploadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/AbortUpload`. */
  public suspend fun abortUpload(
    request: Media.AbortUploadRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.AbortUploadResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/AbortUpload",
    request = request,
    responseDefault = Media.AbortUploadResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/GetAsset`. */
  public suspend fun getAsset(
    request: Media.GetAssetRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.GetAssetResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/GetAsset",
    request = request,
    responseDefault = Media.GetAssetResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/BatchGetAssets`. */
  public suspend fun batchGetAssets(
    request: Media.BatchGetAssetsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.BatchGetAssetsResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/BatchGetAssets",
    request = request,
    responseDefault = Media.BatchGetAssetsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect server-streaming RPC `tokuly.media.v1.MediaService/WatchAsset`. */
  public fun watchAsset(
    request: Media.WatchAssetRequest,
    onEnd: ((StreamEnd) -> Unit)? = null,
  ): Flow<Media.WatchAssetResponse> = transport.serverStream(
    path = "/tokuly.media.v1.MediaService/WatchAsset",
    request = request,
    responseDefault = Media.WatchAssetResponse.getDefaultInstance(),
    onEnd = onEnd,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/DeleteAsset`. */
  public suspend fun deleteAsset(
    request: Media.DeleteAssetRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.DeleteAssetResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/DeleteAsset",
    request = request,
    responseDefault = Media.DeleteAssetResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.media.v1.MediaService/GetLinkPreview`. */
  public suspend fun getLinkPreview(
    request: Media.GetLinkPreviewRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Media.GetLinkPreviewResponse = transport.unary(
    path = "/tokuly.media.v1.MediaService/GetLinkPreview",
    request = request,
    responseDefault = Media.GetLinkPreviewResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
