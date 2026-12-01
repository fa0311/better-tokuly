// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.admin.v1

import tokuly.admin.v1.Admin
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.admin.v1.FeatureFlagService`.
 *
 * All 5 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FeatureFlagServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.admin.v1.FeatureFlagService"
  }

  /** Connect unary RPC `tokuly.admin.v1.FeatureFlagService/ListFlags`. */
  public suspend fun listFlags(
    request: Admin.ListFlagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.ListFlagsResponse = transport.unary(
    path = "/tokuly.admin.v1.FeatureFlagService/ListFlags",
    request = request,
    responseDefault = Admin.ListFlagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.FeatureFlagService/CreateFlag`. */
  public suspend fun createFlag(
    request: Admin.CreateFlagRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.CreateFlagResponse = transport.unary(
    path = "/tokuly.admin.v1.FeatureFlagService/CreateFlag",
    request = request,
    responseDefault = Admin.CreateFlagResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.FeatureFlagService/UpdateFlag`. */
  public suspend fun updateFlag(
    request: Admin.UpdateFlagRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.UpdateFlagResponse = transport.unary(
    path = "/tokuly.admin.v1.FeatureFlagService/UpdateFlag",
    request = request,
    responseDefault = Admin.UpdateFlagResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.FeatureFlagService/DeleteFlag`. */
  public suspend fun deleteFlag(
    request: Admin.DeleteFlagRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.DeleteFlagResponse = transport.unary(
    path = "/tokuly.admin.v1.FeatureFlagService/DeleteFlag",
    request = request,
    responseDefault = Admin.DeleteFlagResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.admin.v1.FeatureFlagService/EvaluateFlags`. */
  public suspend fun evaluateFlags(
    request: Admin.EvaluateFlagsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Admin.EvaluateFlagsResponse = transport.unary(
    path = "/tokuly.admin.v1.FeatureFlagService/EvaluateFlags",
    request = request,
    responseDefault = Admin.EvaluateFlagsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
