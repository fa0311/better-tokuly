// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.stamp.v1

import tokuly.sdk.ConnectTransport
import tokuly.stamp.v1.StampOuterClass

/** Typed client for `tokuly.stamp.v1.StampStoreService`.
 *
 * All 7 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StampStoreServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.stamp.v1.StampStoreService"
  }

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/GetStoreHome`. */
  public suspend fun getStoreHome(
    request: StampOuterClass.GetStoreHomeRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetStoreHomeResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/GetStoreHome",
    request = request,
    responseDefault = StampOuterClass.GetStoreHomeResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/ListStorePacks`. */
  public suspend fun listStorePacks(
    request: StampOuterClass.ListStorePacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListStorePacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/ListStorePacks",
    request = request,
    responseDefault = StampOuterClass.ListStorePacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/SearchPacks`. */
  public suspend fun searchPacks(
    request: StampOuterClass.SearchPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SearchPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/SearchPacks",
    request = request,
    responseDefault = StampOuterClass.SearchPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/ListPopularTags`. */
  public suspend fun listPopularTags(
    request: StampOuterClass.ListPopularTagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListPopularTagsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/ListPopularTags",
    request = request,
    responseDefault = StampOuterClass.ListPopularTagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/ListCreatorPacks`. */
  public suspend fun listCreatorPacks(
    request: StampOuterClass.ListCreatorPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListCreatorPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/ListCreatorPacks",
    request = request,
    responseDefault = StampOuterClass.ListCreatorPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/GetPack`. */
  public suspend fun getPack(
    request: StampOuterClass.GetPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/GetPack",
    request = request,
    responseDefault = StampOuterClass.GetPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampStoreService/GetStamp`. */
  public suspend fun getStamp(
    request: StampOuterClass.GetStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampStoreService/GetStamp",
    request = request,
    responseDefault = StampOuterClass.GetStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
