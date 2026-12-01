// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.social.v1

import tokuly.sdk.ConnectTransport
import tokuly.social.v1.Social

/** Typed client for `tokuly.social.v1.CircleService`.
 *
 * All 10 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class CircleServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.social.v1.CircleService"
  }

  /** Connect unary RPC `tokuly.social.v1.CircleService/ListCircles`. */
  public suspend fun listCircles(
    request: Social.ListCirclesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListCirclesResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/ListCircles",
    request = request,
    responseDefault = Social.ListCirclesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/GetCircle`. */
  public suspend fun getCircle(
    request: Social.GetCircleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetCircleResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/GetCircle",
    request = request,
    responseDefault = Social.GetCircleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/CreateCircle`. */
  public suspend fun createCircle(
    request: Social.CreateCircleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.CreateCircleResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/CreateCircle",
    request = request,
    responseDefault = Social.CreateCircleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/UpdateCircle`. */
  public suspend fun updateCircle(
    request: Social.UpdateCircleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.UpdateCircleResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/UpdateCircle",
    request = request,
    responseDefault = Social.UpdateCircleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/DeleteCircle`. */
  public suspend fun deleteCircle(
    request: Social.DeleteCircleRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.DeleteCircleResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/DeleteCircle",
    request = request,
    responseDefault = Social.DeleteCircleResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/ReorderCircles`. */
  public suspend fun reorderCircles(
    request: Social.ReorderCirclesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ReorderCirclesResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/ReorderCircles",
    request = request,
    responseDefault = Social.ReorderCirclesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/AddCircleMembers`. */
  public suspend fun addCircleMembers(
    request: Social.AddCircleMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.AddCircleMembersResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/AddCircleMembers",
    request = request,
    responseDefault = Social.AddCircleMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/RemoveCircleMembers`. */
  public suspend fun removeCircleMembers(
    request: Social.RemoveCircleMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RemoveCircleMembersResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/RemoveCircleMembers",
    request = request,
    responseDefault = Social.RemoveCircleMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/ListCircleMembers`. */
  public suspend fun listCircleMembers(
    request: Social.ListCircleMembersRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListCircleMembersResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/ListCircleMembers",
    request = request,
    responseDefault = Social.ListCircleMembersResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.CircleService/ListCircleCandidates`. */
  public suspend fun listCircleCandidates(
    request: Social.ListCircleCandidatesRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListCircleCandidatesResponse = transport.unary(
    path = "/tokuly.social.v1.CircleService/ListCircleCandidates",
    request = request,
    responseDefault = Social.ListCircleCandidatesResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
