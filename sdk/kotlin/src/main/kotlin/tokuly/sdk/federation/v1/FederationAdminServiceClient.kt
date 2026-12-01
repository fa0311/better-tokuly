// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.federation.v1

import tokuly.federation.v1.Federation
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.federation.v1.FederationAdminService`.
 *
 * All 3 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class FederationAdminServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.federation.v1.FederationAdminService"
  }

  /** Connect unary RPC `tokuly.federation.v1.FederationAdminService/ListInstances`. */
  public suspend fun listInstances(
    request: Federation.ListInstancesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.ListInstancesResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationAdminService/ListInstances",
    request = request,
    responseDefault = Federation.ListInstancesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationAdminService/SetInstancePolicy`. */
  public suspend fun setInstancePolicy(
    request: Federation.SetInstancePolicyRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.SetInstancePolicyResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationAdminService/SetInstancePolicy",
    request = request,
    responseDefault = Federation.SetInstancePolicyResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.federation.v1.FederationAdminService/ListInstanceActions`. */
  public suspend fun listInstanceActions(
    request: Federation.ListInstanceActionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Federation.ListInstanceActionsResponse = transport.unary(
    path = "/tokuly.federation.v1.FederationAdminService/ListInstanceActions",
    request = request,
    responseDefault = Federation.ListInstanceActionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
