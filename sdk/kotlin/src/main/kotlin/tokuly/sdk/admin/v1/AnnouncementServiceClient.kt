// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.AnnouncementService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AnnouncementServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.AnnouncementService"
  }

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/ListAnnouncements`. */
  public suspend fun listAnnouncements(
    request: Admin.ListAnnouncementsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListAnnouncementsResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/ListAnnouncements",
    request = request,
    responseDefault = Admin.ListAnnouncementsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/GetAnnouncement`. */
  public suspend fun getAnnouncement(
    request: Admin.GetAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/GetAnnouncement",
    request = request,
    responseDefault = Admin.GetAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements`. */
  public suspend fun listManagedAnnouncements(
    request: Admin.ListManagedAnnouncementsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListManagedAnnouncementsResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/ListManagedAnnouncements",
    request = request,
    responseDefault = Admin.ListManagedAnnouncementsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement`. */
  public suspend fun getManagedAnnouncement(
    request: Admin.GetManagedAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetManagedAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/GetManagedAnnouncement",
    request = request,
    responseDefault = Admin.GetManagedAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/CreateAnnouncement`. */
  public suspend fun createAnnouncement(
    request: Admin.CreateAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.CreateAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/CreateAnnouncement",
    request = request,
    responseDefault = Admin.CreateAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/UpdateAnnouncement`. */
  public suspend fun updateAnnouncement(
    request: Admin.UpdateAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.UpdateAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/UpdateAnnouncement",
    request = request,
    responseDefault = Admin.UpdateAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/PublishAnnouncement`. */
  public suspend fun publishAnnouncement(
    request: Admin.PublishAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.PublishAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/PublishAnnouncement",
    request = request,
    responseDefault = Admin.PublishAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement`. */
  public suspend fun unpublishAnnouncement(
    request: Admin.UnpublishAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.UnpublishAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/UnpublishAnnouncement",
    request = request,
    responseDefault = Admin.UnpublishAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.AnnouncementService/DeleteAnnouncement`. */
  public suspend fun deleteAnnouncement(
    request: Admin.DeleteAnnouncementRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.DeleteAnnouncementResponse = transport.unary(
    path = "/tokuly.admin.v1.AnnouncementService/DeleteAnnouncement",
    request = request,
    responseDefault = Admin.DeleteAnnouncementResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
