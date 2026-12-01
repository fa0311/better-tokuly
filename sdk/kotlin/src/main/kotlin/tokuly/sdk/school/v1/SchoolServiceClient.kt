// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.SchoolService`.
 *
 * All 2 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class SchoolServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.SchoolService"
  }

  /** Connect unary RPC `tokuly.school.v1.SchoolService/GetSchoolSettings`. */
  public suspend fun getSchoolSettings(
    request: School.GetSchoolSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetSchoolSettingsResponse = transport.unary(
    path = "/tokuly.school.v1.SchoolService/GetSchoolSettings",
    request = request,
    responseDefault = School.GetSchoolSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.SchoolService/UpdateSchoolSettings`. */
  public suspend fun updateSchoolSettings(
    request: School.UpdateSchoolSettingsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateSchoolSettingsResponse = transport.unary(
    path = "/tokuly.school.v1.SchoolService/UpdateSchoolSettings",
    request = request,
    responseDefault = School.UpdateSchoolSettingsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
