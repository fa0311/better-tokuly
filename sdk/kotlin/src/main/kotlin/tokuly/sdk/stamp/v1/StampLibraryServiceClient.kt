// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.stamp.v1

import tokuly.sdk.ConnectTransport
import tokuly.stamp.v1.StampOuterClass

/** Typed client for `tokuly.stamp.v1.StampLibraryService`.
 *
 * All 21 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StampLibraryServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.stamp.v1.StampLibraryService"
  }

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/GetLibrary`. */
  public suspend fun getLibrary(
    request: StampOuterClass.GetLibraryRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.GetLibraryResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/GetLibrary",
    request = request,
    responseDefault = StampOuterClass.GetLibraryResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListInstalledPacks`. */
  public suspend fun listInstalledPacks(
    request: StampOuterClass.ListInstalledPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListInstalledPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListInstalledPacks",
    request = request,
    responseDefault = StampOuterClass.ListInstalledPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/InstallPack`. */
  public suspend fun installPack(
    request: StampOuterClass.InstallPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.InstallPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/InstallPack",
    request = request,
    responseDefault = StampOuterClass.InstallPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/UninstallPack`. */
  public suspend fun uninstallPack(
    request: StampOuterClass.UninstallPackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UninstallPackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/UninstallPack",
    request = request,
    responseDefault = StampOuterClass.UninstallPackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks`. */
  public suspend fun reorderInstalledPacks(
    request: StampOuterClass.ReorderInstalledPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ReorderInstalledPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ReorderInstalledPacks",
    request = request,
    responseDefault = StampOuterClass.ReorderInstalledPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/PurchasePack`. */
  public suspend fun purchasePack(
    request: StampOuterClass.PurchasePackRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.PurchasePackResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/PurchasePack",
    request = request,
    responseDefault = StampOuterClass.PurchasePackResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks`. */
  public suspend fun listPurchasedPacks(
    request: StampOuterClass.ListPurchasedPacksRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListPurchasedPacksResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListPurchasedPacks",
    request = request,
    responseDefault = StampOuterClass.ListPurchasedPacksResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps`. */
  public suspend fun listFavoriteStamps(
    request: StampOuterClass.ListFavoriteStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListFavoriteStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListFavoriteStamps",
    request = request,
    responseDefault = StampOuterClass.ListFavoriteStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/FavoriteStamp`. */
  public suspend fun favoriteStamp(
    request: StampOuterClass.FavoriteStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.FavoriteStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/FavoriteStamp",
    request = request,
    responseDefault = StampOuterClass.FavoriteStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp`. */
  public suspend fun unfavoriteStamp(
    request: StampOuterClass.UnfavoriteStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UnfavoriteStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/UnfavoriteStamp",
    request = request,
    responseDefault = StampOuterClass.UnfavoriteStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListRecentStamps`. */
  public suspend fun listRecentStamps(
    request: StampOuterClass.ListRecentStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListRecentStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListRecentStamps",
    request = request,
    responseDefault = StampOuterClass.ListRecentStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ClearRecentStamps`. */
  public suspend fun clearRecentStamps(
    request: StampOuterClass.ClearRecentStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ClearRecentStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ClearRecentStamps",
    request = request,
    responseDefault = StampOuterClass.ClearRecentStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/SaveStamp`. */
  public suspend fun saveStamp(
    request: StampOuterClass.SaveStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SaveStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/SaveStamp",
    request = request,
    responseDefault = StampOuterClass.SaveStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/CutOutSubject`. */
  public suspend fun cutOutSubject(
    request: StampOuterClass.CutOutSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.CutOutSubjectResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/CutOutSubject",
    request = request,
    responseDefault = StampOuterClass.CutOutSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp`. */
  public suspend fun createPersonalStamp(
    request: StampOuterClass.CreatePersonalStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.CreatePersonalStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/CreatePersonalStamp",
    request = request,
    responseDefault = StampOuterClass.CreatePersonalStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListPersonalStamps`. */
  public suspend fun listPersonalStamps(
    request: StampOuterClass.ListPersonalStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListPersonalStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListPersonalStamps",
    request = request,
    responseDefault = StampOuterClass.ListPersonalStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp`. */
  public suspend fun updatePersonalStamp(
    request: StampOuterClass.UpdatePersonalStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.UpdatePersonalStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/UpdatePersonalStamp",
    request = request,
    responseDefault = StampOuterClass.UpdatePersonalStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp`. */
  public suspend fun deletePersonalStamp(
    request: StampOuterClass.DeletePersonalStampRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.DeletePersonalStampResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/DeletePersonalStamp",
    request = request,
    responseDefault = StampOuterClass.DeletePersonalStampResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps`. */
  public suspend fun reorderPersonalStamps(
    request: StampOuterClass.ReorderPersonalStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ReorderPersonalStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ReorderPersonalStamps",
    request = request,
    responseDefault = StampOuterClass.ReorderPersonalStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps`. */
  public suspend fun searchLibraryStamps(
    request: StampOuterClass.SearchLibraryStampsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.SearchLibraryStampsResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/SearchLibraryStamps",
    request = request,
    responseDefault = StampOuterClass.SearchLibraryStampsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.stamp.v1.StampLibraryService/ListUsageLog`. */
  public suspend fun listUsageLog(
    request: StampOuterClass.ListUsageLogRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): StampOuterClass.ListUsageLogResponse = transport.unary(
    path = "/tokuly.stamp.v1.StampLibraryService/ListUsageLog",
    request = request,
    responseDefault = StampOuterClass.ListUsageLogResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
