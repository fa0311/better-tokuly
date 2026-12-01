// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.stamp.v1

import tokuly.sdk.ConnectTransport
import tokuly.stamp.v1.StampOuterClass

/** Typed client for `tokuly.stamp.v1.StampStudioService`.
 *
 * All 12 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StampStudioServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.stamp.v1.StampStudioService"
  }

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/GetCreatorProfile`. */
  public suspend fun getCreatorProfile(
    request: StampOuterClass.GetCreatorProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetCreatorProfileResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/GetCreatorProfile",
    request = request,
    responseDefault = StampOuterClass.GetCreatorProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/ListMyPacks`. */
  public suspend fun listMyPacks(
    request: StampOuterClass.ListMyPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListMyPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/ListMyPacks",
    request = request,
    responseDefault = StampOuterClass.ListMyPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/CreatePack`. */
  public suspend fun createPack(
    request: StampOuterClass.CreatePackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.CreatePackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/CreatePack",
    request = request,
    responseDefault = StampOuterClass.CreatePackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/UpdatePack`. */
  public suspend fun updatePack(
    request: StampOuterClass.UpdatePackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UpdatePackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/UpdatePack",
    request = request,
    responseDefault = StampOuterClass.UpdatePackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/DeletePack`. */
  public suspend fun deletePack(
    request: StampOuterClass.DeletePackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.DeletePackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/DeletePack",
    request = request,
    responseDefault = StampOuterClass.DeletePackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/AddStamps`. */
  public suspend fun addStamps(
    request: StampOuterClass.AddStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.AddStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/AddStamps",
    request = request,
    responseDefault = StampOuterClass.AddStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/UpdateStamp`. */
  public suspend fun updateStamp(
    request: StampOuterClass.UpdateStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UpdateStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/UpdateStamp",
    request = request,
    responseDefault = StampOuterClass.UpdateStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/RemoveStamp`. */
  public suspend fun removeStamp(
    request: StampOuterClass.RemoveStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.RemoveStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/RemoveStamp",
    request = request,
    responseDefault = StampOuterClass.RemoveStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/ReorderStamps`. */
  public suspend fun reorderStamps(
    request: StampOuterClass.ReorderStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ReorderStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/ReorderStamps",
    request = request,
    responseDefault = StampOuterClass.ReorderStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/SubmitPack`. */
  public suspend fun submitPack(
    request: StampOuterClass.SubmitPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SubmitPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/SubmitPack",
    request = request,
    responseDefault = StampOuterClass.SubmitPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/UnpublishPack`. */
  public suspend fun unpublishPack(
    request: StampOuterClass.UnpublishPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UnpublishPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/UnpublishPack",
    request = request,
    responseDefault = StampOuterClass.UnpublishPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStudioService/GetPackStats`. */
  public suspend fun getPackStats(
    request: StampOuterClass.GetPackStatsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetPackStatsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStudioService/GetPackStats",
    request = request,
    responseDefault = StampOuterClass.GetPackStatsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
