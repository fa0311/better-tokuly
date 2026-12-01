// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.ModerationService`.
 *
 * All 10 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ModerationServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.ModerationService"
  }

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/ListCases`. */
  public suspend fun listCases(
    request: Admin.ListCasesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListCasesResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/ListCases",
    request = request,
    responseDefault = Admin.ListCasesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/GetCase`. */
  public suspend fun getCase(
    request: Admin.GetCaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetCaseResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/GetCase",
    request = request,
    responseDefault = Admin.GetCaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/GetReportedProfile`. */
  public suspend fun getReportedProfile(
    request: Admin.GetReportedProfileRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.GetReportedProfileResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/GetReportedProfile",
    request = request,
    responseDefault = Admin.GetReportedProfileResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/ListCaseReports`. */
  public suspend fun listCaseReports(
    request: Admin.ListCaseReportsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListCaseReportsResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/ListCaseReports",
    request = request,
    responseDefault = Admin.ListCaseReportsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/AssignCase`. */
  public suspend fun assignCase(
    request: Admin.AssignCaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.AssignCaseResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/AssignCase",
    request = request,
    responseDefault = Admin.AssignCaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/AddCaseNote`. */
  public suspend fun addCaseNote(
    request: Admin.AddCaseNoteRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.AddCaseNoteResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/AddCaseNote",
    request = request,
    responseDefault = Admin.AddCaseNoteResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/ResolveCase`. */
  public suspend fun resolveCase(
    request: Admin.ResolveCaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ResolveCaseResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/ResolveCase",
    request = request,
    responseDefault = Admin.ResolveCaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/ReopenCase`. */
  public suspend fun reopenCase(
    request: Admin.ReopenCaseRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ReopenCaseResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/ReopenCase",
    request = request,
    responseDefault = Admin.ReopenCaseResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/TakedownContent`. */
  public suspend fun takedownContent(
    request: Admin.TakedownContentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.TakedownContentResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/TakedownContent",
    request = request,
    responseDefault = Admin.TakedownContentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.ModerationService/ListModerationActions`. */
  public suspend fun listModerationActions(
    request: Admin.ListModerationActionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListModerationActionsResponse = transport.unary(
    path = "/tokuly.admin.v1.ModerationService/ListModerationActions",
    request = request,
    responseDefault = Admin.ListModerationActionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
