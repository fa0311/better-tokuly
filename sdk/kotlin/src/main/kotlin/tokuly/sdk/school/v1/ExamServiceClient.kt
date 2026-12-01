// Generated from sdk/catalog/rpcs.json (descriptor sha256: fe531241b33992d7afbfa02515ac69544eaf9ccad9e221296ec13db270cd7289).
// DO NOT EDIT: regenerate with `python3 scripts/generate-services.py`.
package tokuly.sdk.school.v1

import tokuly.school.v1.School
import tokuly.sdk.ConnectTransport

/** Typed client for `tokuly.school.v1.ExamService`.
 *
 * All 8 RPCs are covered; request/response types are
 * protobuf-generated classes. Obtain via `TokulyClient.service()` or the
 * generated extension property.
 */
public class ExamServiceClient public constructor(
  public val transport: ConnectTransport,
) {
  public companion object {
    public const val SERVICE_NAME: String = "tokuly.school.v1.ExamService"
  }

  /** Connect unary RPC `tokuly.school.v1.ExamService/ListExams`. */
  public suspend fun listExams(
    request: School.ListExamsRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.ListExamsResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/ListExams",
    request = request,
    responseDefault = School.ListExamsResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/GetExam`. */
  public suspend fun getExam(
    request: School.GetExamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.GetExamResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/GetExam",
    request = request,
    responseDefault = School.GetExamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/CreateExam`. */
  public suspend fun createExam(
    request: School.CreateExamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.CreateExamResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/CreateExam",
    request = request,
    responseDefault = School.CreateExamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/UpdateExam`. */
  public suspend fun updateExam(
    request: School.UpdateExamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.UpdateExamResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/UpdateExam",
    request = request,
    responseDefault = School.UpdateExamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/DeleteExam`. */
  public suspend fun deleteExam(
    request: School.DeleteExamRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteExamResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/DeleteExam",
    request = request,
    responseDefault = School.DeleteExamResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/PutExamSubject`. */
  public suspend fun putExamSubject(
    request: School.PutExamSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.PutExamSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/PutExamSubject",
    request = request,
    responseDefault = School.PutExamSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/DeleteExamSubject`. */
  public suspend fun deleteExamSubject(
    request: School.DeleteExamSubjectRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.DeleteExamSubjectResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/DeleteExamSubject",
    request = request,
    responseDefault = School.DeleteExamSubjectResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )

  /** Connect unary RPC `tokuly.school.v1.ExamService/SetExamResult`. */
  public suspend fun setExamResult(
    request: School.SetExamResultRequest,
    onHeaders: ((Map<String, List<String>>) -> Unit)? = null,
  ): School.SetExamResultResponse = transport.unary(
    path = "/tokuly.school.v1.ExamService/SetExamResult",
    request = request,
    responseDefault = School.SetExamResultResponse.getDefaultInstance(),
    onHeaders = onHeaders,
  )
}
