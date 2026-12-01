// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.AssignmentService`.
 *
 * All 4 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class AssignmentServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.AssignmentService"
  }

  /** Connect unary RPC `tokuly.school.v1.AssignmentService/ListAssignments`. */
  public suspend fun listAssignments(
    request: School.ListAssignmentsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListAssignmentsResponse = transport.unary(
    path = "/tokuly.school.v1.AssignmentService/ListAssignments",
    request = request,
    responseDefault = School.ListAssignmentsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.AssignmentService/CreateAssignment`. */
  public suspend fun createAssignment(
    request: School.CreateAssignmentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateAssignmentResponse = transport.unary(
    path = "/tokuly.school.v1.AssignmentService/CreateAssignment",
    request = request,
    responseDefault = School.CreateAssignmentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.AssignmentService/UpdateAssignment`. */
  public suspend fun updateAssignment(
    request: School.UpdateAssignmentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateAssignmentResponse = transport.unary(
    path = "/tokuly.school.v1.AssignmentService/UpdateAssignment",
    request = request,
    responseDefault = School.UpdateAssignmentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.AssignmentService/DeleteAssignment`. */
  public suspend fun deleteAssignment(
    request: School.DeleteAssignmentRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteAssignmentResponse = transport.unary(
    path = "/tokuly.school.v1.AssignmentService/DeleteAssignment",
    request = request,
    responseDefault = School.DeleteAssignmentResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
