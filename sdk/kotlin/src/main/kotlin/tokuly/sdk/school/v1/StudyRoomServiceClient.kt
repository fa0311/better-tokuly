// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.StudyRoomService`.
 *
 * All 13 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class StudyRoomServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.StudyRoomService"
  }

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/CreateStudyRoom`. */
  public suspend fun createStudyRoom(
    request: School.CreateStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/CreateStudyRoom",
    request = request,
    responseDefault = School.CreateStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/GetStudyRoom`. */
  public suspend fun getStudyRoom(
    request: School.GetStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/GetStudyRoom",
    request = request,
    responseDefault = School.GetStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/UpdateStudyRoom`. */
  public suspend fun updateStudyRoom(
    request: School.UpdateStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/UpdateStudyRoom",
    request = request,
    responseDefault = School.UpdateStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/CloseStudyRoom`. */
  public suspend fun closeStudyRoom(
    request: School.CloseStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CloseStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/CloseStudyRoom",
    request = request,
    responseDefault = School.CloseStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/ListStudyRooms`. */
  public suspend fun listStudyRooms(
    request: School.ListStudyRoomsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListStudyRoomsResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/ListStudyRooms",
    request = request,
    responseDefault = School.ListStudyRoomsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/JoinStudyRoom`. */
  public suspend fun joinStudyRoom(
    request: School.JoinStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.JoinStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/JoinStudyRoom",
    request = request,
    responseDefault = School.JoinStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/LeaveStudyRoom`. */
  public suspend fun leaveStudyRoom(
    request: School.LeaveStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.LeaveStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/LeaveStudyRoom",
    request = request,
    responseDefault = School.LeaveStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/SetStudyRoomSubject`. */
  public suspend fun setStudyRoomSubject(
    request: School.SetStudyRoomSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.SetStudyRoomSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/SetStudyRoomSubject",
    request = request,
    responseDefault = School.SetStudyRoomSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer`. */
  public suspend fun controlStudyRoomTimer(
    request: School.ControlStudyRoomTimerRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ControlStudyRoomTimerResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer",
    request = request,
    responseDefault = School.ControlStudyRoomTimerResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/SendStudyRoomReaction`. */
  public suspend fun sendStudyRoomReaction(
    request: School.SendStudyRoomReactionRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.SendStudyRoomReactionResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/SendStudyRoomReaction",
    request = request,
    responseDefault = School.SendStudyRoomReactionResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/InviteToStudyRoom`. */
  public suspend fun inviteToStudyRoom(
    request: School.InviteToStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.InviteToStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/InviteToStudyRoom",
    request = request,
    responseDefault = School.InviteToStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom`. */
  public suspend fun uninviteFromStudyRoom(
    request: School.UninviteFromStudyRoomRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UninviteFromStudyRoomResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom",
    request = request,
    responseDefault = School.UninviteFromStudyRoomResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember`. */
  public suspend fun removeStudyRoomMember(
    request: School.RemoveStudyRoomMemberRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.RemoveStudyRoomMemberResponse = transport.unary(
    path = "/tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember",
    request = request,
    responseDefault = School.RemoveStudyRoomMemberResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
