// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.social.v1

import tokuly.sdk.ConnectTransport
import tokuly.social.v1.Social

/** Typed client for `tokuly.social.v1.InteractionService`.
 *
 * All 9 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class InteractionServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.social.v1.InteractionService"
  }

  /** Connect unary RPC `tokuly.social.v1.InteractionService/Bump`. */
  public suspend fun bump(
    request: Social.BumpRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.BumpResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/Bump",
    request = request,
    responseDefault = Social.BumpResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/ListBumps`. */
  public suspend fun listBumps(
    request: Social.ListBumpsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListBumpsResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/ListBumps",
    request = request,
    responseDefault = Social.ListBumpsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/Buzz`. */
  public suspend fun buzz(
    request: Social.BuzzRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.BuzzResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/Buzz",
    request = request,
    responseDefault = Social.BuzzResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/Knock`. */
  public suspend fun knock(
    request: Social.KnockRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.KnockResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/Knock",
    request = request,
    responseDefault = Social.KnockResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/SendMapReaction`. */
  public suspend fun sendMapReaction(
    request: Social.SendMapReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.SendMapReactionResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/SendMapReaction",
    request = request,
    responseDefault = Social.SendMapReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/ListPendingMapReactions`. */
  public suspend fun listPendingMapReactions(
    request: Social.ListPendingMapReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.ListPendingMapReactionsResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/ListPendingMapReactions",
    request = request,
    responseDefault = Social.ListPendingMapReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/AckMapReactions`. */
  public suspend fun ackMapReactions(
    request: Social.AckMapReactionsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.AckMapReactionsResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/AckMapReactions",
    request = request,
    responseDefault = Social.AckMapReactionsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/RecordMapView`. */
  public suspend fun recordMapView(
    request: Social.RecordMapViewRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.RecordMapViewResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/RecordMapView",
    request = request,
    responseDefault = Social.RecordMapViewResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.social.v1.InteractionService/GetMapViews`. */
  public suspend fun getMapViews(
    request: Social.GetMapViewsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): Social.GetMapViewsResponse = transport.unary(
    path = "/tokuly.social.v1.InteractionService/GetMapViews",
    request = request,
    responseDefault = Social.GetMapViewsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
