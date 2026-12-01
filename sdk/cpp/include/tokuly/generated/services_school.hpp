// GENERATED — do not edit. Regenerate with: python3 tools/generate.py
// Source: sdk/ir/api.json (tokuly/school/v1/school.proto), generator cpp-generate/1
#pragma once

#include <functional>
#include <string>
#include <vector>

#include "tokuly/client.hpp"
#include "tokuly/generated/types_school.hpp"

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.AssignmentService — 4 RPCs.
class AssignmentServiceClient {
 public:
  explicit AssignmentServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.AssignmentService"; }

  ::tokuly::school::v1::ListAssignmentsResponse listAssignments(const ::tokuly::school::v1::ListAssignmentsRequest& request) {
    return client_.call<::tokuly::school::v1::ListAssignmentsRequest, ::tokuly::school::v1::ListAssignmentsResponse>("/tokuly.school.v1.AssignmentService/ListAssignments", request);
  }
  ::tokuly::school::v1::CreateAssignmentResponse createAssignment(const ::tokuly::school::v1::CreateAssignmentRequest& request) {
    return client_.call<::tokuly::school::v1::CreateAssignmentRequest, ::tokuly::school::v1::CreateAssignmentResponse>("/tokuly.school.v1.AssignmentService/CreateAssignment", request);
  }
  ::tokuly::school::v1::UpdateAssignmentResponse updateAssignment(const ::tokuly::school::v1::UpdateAssignmentRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateAssignmentRequest, ::tokuly::school::v1::UpdateAssignmentResponse>("/tokuly.school.v1.AssignmentService/UpdateAssignment", request);
  }
  ::tokuly::school::v1::DeleteAssignmentResponse deleteAssignment(const ::tokuly::school::v1::DeleteAssignmentRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteAssignmentRequest, ::tokuly::school::v1::DeleteAssignmentResponse>("/tokuly.school.v1.AssignmentService/DeleteAssignment", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.ExamService — 8 RPCs.
class ExamServiceClient {
 public:
  explicit ExamServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.ExamService"; }

  ::tokuly::school::v1::ListExamsResponse listExams(const ::tokuly::school::v1::ListExamsRequest& request) {
    return client_.call<::tokuly::school::v1::ListExamsRequest, ::tokuly::school::v1::ListExamsResponse>("/tokuly.school.v1.ExamService/ListExams", request);
  }
  ::tokuly::school::v1::GetExamResponse getExam(const ::tokuly::school::v1::GetExamRequest& request) {
    return client_.call<::tokuly::school::v1::GetExamRequest, ::tokuly::school::v1::GetExamResponse>("/tokuly.school.v1.ExamService/GetExam", request);
  }
  ::tokuly::school::v1::CreateExamResponse createExam(const ::tokuly::school::v1::CreateExamRequest& request) {
    return client_.call<::tokuly::school::v1::CreateExamRequest, ::tokuly::school::v1::CreateExamResponse>("/tokuly.school.v1.ExamService/CreateExam", request);
  }
  ::tokuly::school::v1::UpdateExamResponse updateExam(const ::tokuly::school::v1::UpdateExamRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateExamRequest, ::tokuly::school::v1::UpdateExamResponse>("/tokuly.school.v1.ExamService/UpdateExam", request);
  }
  ::tokuly::school::v1::DeleteExamResponse deleteExam(const ::tokuly::school::v1::DeleteExamRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteExamRequest, ::tokuly::school::v1::DeleteExamResponse>("/tokuly.school.v1.ExamService/DeleteExam", request);
  }
  ::tokuly::school::v1::PutExamSubjectResponse putExamSubject(const ::tokuly::school::v1::PutExamSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::PutExamSubjectRequest, ::tokuly::school::v1::PutExamSubjectResponse>("/tokuly.school.v1.ExamService/PutExamSubject", request);
  }
  ::tokuly::school::v1::DeleteExamSubjectResponse deleteExamSubject(const ::tokuly::school::v1::DeleteExamSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteExamSubjectRequest, ::tokuly::school::v1::DeleteExamSubjectResponse>("/tokuly.school.v1.ExamService/DeleteExamSubject", request);
  }
  ::tokuly::school::v1::SetExamResultResponse setExamResult(const ::tokuly::school::v1::SetExamResultRequest& request) {
    return client_.call<::tokuly::school::v1::SetExamResultRequest, ::tokuly::school::v1::SetExamResultResponse>("/tokuly.school.v1.ExamService/SetExamResult", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.SchoolService — 2 RPCs.
class SchoolServiceClient {
 public:
  explicit SchoolServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.SchoolService"; }

  ::tokuly::school::v1::GetSchoolSettingsResponse getSchoolSettings(const ::tokuly::school::v1::GetSchoolSettingsRequest& request) {
    return client_.call<::tokuly::school::v1::GetSchoolSettingsRequest, ::tokuly::school::v1::GetSchoolSettingsResponse>("/tokuly.school.v1.SchoolService/GetSchoolSettings", request);
  }
  ::tokuly::school::v1::UpdateSchoolSettingsResponse updateSchoolSettings(const ::tokuly::school::v1::UpdateSchoolSettingsRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateSchoolSettingsRequest, ::tokuly::school::v1::UpdateSchoolSettingsResponse>("/tokuly.school.v1.SchoolService/UpdateSchoolSettings", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.StudyRoomService — 13 RPCs.
class StudyRoomServiceClient {
 public:
  explicit StudyRoomServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.StudyRoomService"; }

  ::tokuly::school::v1::CreateStudyRoomResponse createStudyRoom(const ::tokuly::school::v1::CreateStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::CreateStudyRoomRequest, ::tokuly::school::v1::CreateStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/CreateStudyRoom", request);
  }
  ::tokuly::school::v1::GetStudyRoomResponse getStudyRoom(const ::tokuly::school::v1::GetStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::GetStudyRoomRequest, ::tokuly::school::v1::GetStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/GetStudyRoom", request);
  }
  ::tokuly::school::v1::UpdateStudyRoomResponse updateStudyRoom(const ::tokuly::school::v1::UpdateStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateStudyRoomRequest, ::tokuly::school::v1::UpdateStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/UpdateStudyRoom", request);
  }
  ::tokuly::school::v1::CloseStudyRoomResponse closeStudyRoom(const ::tokuly::school::v1::CloseStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::CloseStudyRoomRequest, ::tokuly::school::v1::CloseStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/CloseStudyRoom", request);
  }
  ::tokuly::school::v1::ListStudyRoomsResponse listStudyRooms(const ::tokuly::school::v1::ListStudyRoomsRequest& request) {
    return client_.call<::tokuly::school::v1::ListStudyRoomsRequest, ::tokuly::school::v1::ListStudyRoomsResponse>("/tokuly.school.v1.StudyRoomService/ListStudyRooms", request);
  }
  ::tokuly::school::v1::JoinStudyRoomResponse joinStudyRoom(const ::tokuly::school::v1::JoinStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::JoinStudyRoomRequest, ::tokuly::school::v1::JoinStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/JoinStudyRoom", request);
  }
  ::tokuly::school::v1::LeaveStudyRoomResponse leaveStudyRoom(const ::tokuly::school::v1::LeaveStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::LeaveStudyRoomRequest, ::tokuly::school::v1::LeaveStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/LeaveStudyRoom", request);
  }
  ::tokuly::school::v1::SetStudyRoomSubjectResponse setStudyRoomSubject(const ::tokuly::school::v1::SetStudyRoomSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::SetStudyRoomSubjectRequest, ::tokuly::school::v1::SetStudyRoomSubjectResponse>("/tokuly.school.v1.StudyRoomService/SetStudyRoomSubject", request);
  }
  ::tokuly::school::v1::ControlStudyRoomTimerResponse controlStudyRoomTimer(const ::tokuly::school::v1::ControlStudyRoomTimerRequest& request) {
    return client_.call<::tokuly::school::v1::ControlStudyRoomTimerRequest, ::tokuly::school::v1::ControlStudyRoomTimerResponse>("/tokuly.school.v1.StudyRoomService/ControlStudyRoomTimer", request);
  }
  ::tokuly::school::v1::SendStudyRoomReactionResponse sendStudyRoomReaction(const ::tokuly::school::v1::SendStudyRoomReactionRequest& request) {
    return client_.call<::tokuly::school::v1::SendStudyRoomReactionRequest, ::tokuly::school::v1::SendStudyRoomReactionResponse>("/tokuly.school.v1.StudyRoomService/SendStudyRoomReaction", request);
  }
  ::tokuly::school::v1::InviteToStudyRoomResponse inviteToStudyRoom(const ::tokuly::school::v1::InviteToStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::InviteToStudyRoomRequest, ::tokuly::school::v1::InviteToStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/InviteToStudyRoom", request);
  }
  ::tokuly::school::v1::UninviteFromStudyRoomResponse uninviteFromStudyRoom(const ::tokuly::school::v1::UninviteFromStudyRoomRequest& request) {
    return client_.call<::tokuly::school::v1::UninviteFromStudyRoomRequest, ::tokuly::school::v1::UninviteFromStudyRoomResponse>("/tokuly.school.v1.StudyRoomService/UninviteFromStudyRoom", request);
  }
  ::tokuly::school::v1::RemoveStudyRoomMemberResponse removeStudyRoomMember(const ::tokuly::school::v1::RemoveStudyRoomMemberRequest& request) {
    return client_.call<::tokuly::school::v1::RemoveStudyRoomMemberRequest, ::tokuly::school::v1::RemoveStudyRoomMemberResponse>("/tokuly.school.v1.StudyRoomService/RemoveStudyRoomMember", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.StudyService — 18 RPCs.
class StudyServiceClient {
 public:
  explicit StudyServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.StudyService"; }

  ::tokuly::school::v1::StartStudySessionResponse startStudySession(const ::tokuly::school::v1::StartStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::StartStudySessionRequest, ::tokuly::school::v1::StartStudySessionResponse>("/tokuly.school.v1.StudyService/StartStudySession", request);
  }
  ::tokuly::school::v1::PauseStudySessionResponse pauseStudySession(const ::tokuly::school::v1::PauseStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::PauseStudySessionRequest, ::tokuly::school::v1::PauseStudySessionResponse>("/tokuly.school.v1.StudyService/PauseStudySession", request);
  }
  ::tokuly::school::v1::ResumeStudySessionResponse resumeStudySession(const ::tokuly::school::v1::ResumeStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::ResumeStudySessionRequest, ::tokuly::school::v1::ResumeStudySessionResponse>("/tokuly.school.v1.StudyService/ResumeStudySession", request);
  }
  ::tokuly::school::v1::StopStudySessionResponse stopStudySession(const ::tokuly::school::v1::StopStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::StopStudySessionRequest, ::tokuly::school::v1::StopStudySessionResponse>("/tokuly.school.v1.StudyService/StopStudySession", request);
  }
  ::tokuly::school::v1::HeartbeatStudySessionResponse heartbeatStudySession(const ::tokuly::school::v1::HeartbeatStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::HeartbeatStudySessionRequest, ::tokuly::school::v1::HeartbeatStudySessionResponse>("/tokuly.school.v1.StudyService/HeartbeatStudySession", request);
  }
  ::tokuly::school::v1::SkipStudyPhaseResponse skipStudyPhase(const ::tokuly::school::v1::SkipStudyPhaseRequest& request) {
    return client_.call<::tokuly::school::v1::SkipStudyPhaseRequest, ::tokuly::school::v1::SkipStudyPhaseResponse>("/tokuly.school.v1.StudyService/SkipStudyPhase", request);
  }
  ::tokuly::school::v1::GetCurrentStudySessionResponse getCurrentStudySession(const ::tokuly::school::v1::GetCurrentStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::GetCurrentStudySessionRequest, ::tokuly::school::v1::GetCurrentStudySessionResponse>("/tokuly.school.v1.StudyService/GetCurrentStudySession", request);
  }
  ::tokuly::school::v1::LogStudySessionResponse logStudySession(const ::tokuly::school::v1::LogStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::LogStudySessionRequest, ::tokuly::school::v1::LogStudySessionResponse>("/tokuly.school.v1.StudyService/LogStudySession", request);
  }
  ::tokuly::school::v1::UpdateStudySessionResponse updateStudySession(const ::tokuly::school::v1::UpdateStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateStudySessionRequest, ::tokuly::school::v1::UpdateStudySessionResponse>("/tokuly.school.v1.StudyService/UpdateStudySession", request);
  }
  ::tokuly::school::v1::DeleteStudySessionResponse deleteStudySession(const ::tokuly::school::v1::DeleteStudySessionRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteStudySessionRequest, ::tokuly::school::v1::DeleteStudySessionResponse>("/tokuly.school.v1.StudyService/DeleteStudySession", request);
  }
  ::tokuly::school::v1::ListStudySessionsResponse listStudySessions(const ::tokuly::school::v1::ListStudySessionsRequest& request) {
    return client_.call<::tokuly::school::v1::ListStudySessionsRequest, ::tokuly::school::v1::ListStudySessionsResponse>("/tokuly.school.v1.StudyService/ListStudySessions", request);
  }
  ::tokuly::school::v1::GetStudySummaryResponse getStudySummary(const ::tokuly::school::v1::GetStudySummaryRequest& request) {
    return client_.call<::tokuly::school::v1::GetStudySummaryRequest, ::tokuly::school::v1::GetStudySummaryResponse>("/tokuly.school.v1.StudyService/GetStudySummary", request);
  }
  ::tokuly::school::v1::GetStudyProgressResponse getStudyProgress(const ::tokuly::school::v1::GetStudyProgressRequest& request) {
    return client_.call<::tokuly::school::v1::GetStudyProgressRequest, ::tokuly::school::v1::GetStudyProgressResponse>("/tokuly.school.v1.StudyService/GetStudyProgress", request);
  }
  ::tokuly::school::v1::GetStudyHeatmapResponse getStudyHeatmap(const ::tokuly::school::v1::GetStudyHeatmapRequest& request) {
    return client_.call<::tokuly::school::v1::GetStudyHeatmapRequest, ::tokuly::school::v1::GetStudyHeatmapResponse>("/tokuly.school.v1.StudyService/GetStudyHeatmap", request);
  }
  ::tokuly::school::v1::ListStudyingFriendsResponse listStudyingFriends(const ::tokuly::school::v1::ListStudyingFriendsRequest& request) {
    return client_.call<::tokuly::school::v1::ListStudyingFriendsRequest, ::tokuly::school::v1::ListStudyingFriendsResponse>("/tokuly.school.v1.StudyService/ListStudyingFriends", request);
  }
  ::tokuly::school::v1::GetStudyRankingResponse getStudyRanking(const ::tokuly::school::v1::GetStudyRankingRequest& request) {
    return client_.call<::tokuly::school::v1::GetStudyRankingRequest, ::tokuly::school::v1::GetStudyRankingResponse>("/tokuly.school.v1.StudyService/GetStudyRanking", request);
  }
  ::tokuly::school::v1::CheerStudyResponse cheerStudy(const ::tokuly::school::v1::CheerStudyRequest& request) {
    return client_.call<::tokuly::school::v1::CheerStudyRequest, ::tokuly::school::v1::CheerStudyResponse>("/tokuly.school.v1.StudyService/CheerStudy", request);
  }
  ::tokuly::school::v1::ListStudyCheersResponse listStudyCheers(const ::tokuly::school::v1::ListStudyCheersRequest& request) {
    return client_.call<::tokuly::school::v1::ListStudyCheersRequest, ::tokuly::school::v1::ListStudyCheersResponse>("/tokuly.school.v1.StudyService/ListStudyCheers", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

namespace tokuly {
namespace school {
namespace v1 {
// tokuly.school.v1.TimetableService — 23 RPCs.
class TimetableServiceClient {
 public:
  explicit TimetableServiceClient(::tokuly::Client& client) : client_(client) {}

  static const char* service_name() { return "tokuly.school.v1.TimetableService"; }

  ::tokuly::school::v1::ListLayoutPresetsResponse listLayoutPresets(const ::tokuly::school::v1::ListLayoutPresetsRequest& request) {
    return client_.call<::tokuly::school::v1::ListLayoutPresetsRequest, ::tokuly::school::v1::ListLayoutPresetsResponse>("/tokuly.school.v1.TimetableService/ListLayoutPresets", request);
  }
  ::tokuly::school::v1::ListSubjectsResponse listSubjects(const ::tokuly::school::v1::ListSubjectsRequest& request) {
    return client_.call<::tokuly::school::v1::ListSubjectsRequest, ::tokuly::school::v1::ListSubjectsResponse>("/tokuly.school.v1.TimetableService/ListSubjects", request);
  }
  ::tokuly::school::v1::CreateSubjectResponse createSubject(const ::tokuly::school::v1::CreateSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::CreateSubjectRequest, ::tokuly::school::v1::CreateSubjectResponse>("/tokuly.school.v1.TimetableService/CreateSubject", request);
  }
  ::tokuly::school::v1::UpdateSubjectResponse updateSubject(const ::tokuly::school::v1::UpdateSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateSubjectRequest, ::tokuly::school::v1::UpdateSubjectResponse>("/tokuly.school.v1.TimetableService/UpdateSubject", request);
  }
  ::tokuly::school::v1::DeleteSubjectResponse deleteSubject(const ::tokuly::school::v1::DeleteSubjectRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteSubjectRequest, ::tokuly::school::v1::DeleteSubjectResponse>("/tokuly.school.v1.TimetableService/DeleteSubject", request);
  }
  ::tokuly::school::v1::ListTermsResponse listTerms(const ::tokuly::school::v1::ListTermsRequest& request) {
    return client_.call<::tokuly::school::v1::ListTermsRequest, ::tokuly::school::v1::ListTermsResponse>("/tokuly.school.v1.TimetableService/ListTerms", request);
  }
  ::tokuly::school::v1::GetTermResponse getTerm(const ::tokuly::school::v1::GetTermRequest& request) {
    return client_.call<::tokuly::school::v1::GetTermRequest, ::tokuly::school::v1::GetTermResponse>("/tokuly.school.v1.TimetableService/GetTerm", request);
  }
  ::tokuly::school::v1::CreateTermResponse createTerm(const ::tokuly::school::v1::CreateTermRequest& request) {
    return client_.call<::tokuly::school::v1::CreateTermRequest, ::tokuly::school::v1::CreateTermResponse>("/tokuly.school.v1.TimetableService/CreateTerm", request);
  }
  ::tokuly::school::v1::UpdateTermResponse updateTerm(const ::tokuly::school::v1::UpdateTermRequest& request) {
    return client_.call<::tokuly::school::v1::UpdateTermRequest, ::tokuly::school::v1::UpdateTermResponse>("/tokuly.school.v1.TimetableService/UpdateTerm", request);
  }
  ::tokuly::school::v1::DeleteTermResponse deleteTerm(const ::tokuly::school::v1::DeleteTermRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteTermRequest, ::tokuly::school::v1::DeleteTermResponse>("/tokuly.school.v1.TimetableService/DeleteTerm", request);
  }
  ::tokuly::school::v1::PutTimetableEntriesResponse putTimetableEntries(const ::tokuly::school::v1::PutTimetableEntriesRequest& request) {
    return client_.call<::tokuly::school::v1::PutTimetableEntriesRequest, ::tokuly::school::v1::PutTimetableEntriesResponse>("/tokuly.school.v1.TimetableService/PutTimetableEntries", request);
  }
  ::tokuly::school::v1::DeleteTimetableEntriesResponse deleteTimetableEntries(const ::tokuly::school::v1::DeleteTimetableEntriesRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteTimetableEntriesRequest, ::tokuly::school::v1::DeleteTimetableEntriesResponse>("/tokuly.school.v1.TimetableService/DeleteTimetableEntries", request);
  }
  ::tokuly::school::v1::CreateTimetableChangeResponse createTimetableChange(const ::tokuly::school::v1::CreateTimetableChangeRequest& request) {
    return client_.call<::tokuly::school::v1::CreateTimetableChangeRequest, ::tokuly::school::v1::CreateTimetableChangeResponse>("/tokuly.school.v1.TimetableService/CreateTimetableChange", request);
  }
  ::tokuly::school::v1::DeleteTimetableChangeResponse deleteTimetableChange(const ::tokuly::school::v1::DeleteTimetableChangeRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteTimetableChangeRequest, ::tokuly::school::v1::DeleteTimetableChangeResponse>("/tokuly.school.v1.TimetableService/DeleteTimetableChange", request);
  }
  ::tokuly::school::v1::CreateDayOverrideResponse createDayOverride(const ::tokuly::school::v1::CreateDayOverrideRequest& request) {
    return client_.call<::tokuly::school::v1::CreateDayOverrideRequest, ::tokuly::school::v1::CreateDayOverrideResponse>("/tokuly.school.v1.TimetableService/CreateDayOverride", request);
  }
  ::tokuly::school::v1::DeleteDayOverrideResponse deleteDayOverride(const ::tokuly::school::v1::DeleteDayOverrideRequest& request) {
    return client_.call<::tokuly::school::v1::DeleteDayOverrideRequest, ::tokuly::school::v1::DeleteDayOverrideResponse>("/tokuly.school.v1.TimetableService/DeleteDayOverride", request);
  }
  ::tokuly::school::v1::GetDayResponse getDay(const ::tokuly::school::v1::GetDayRequest& request) {
    return client_.call<::tokuly::school::v1::GetDayRequest, ::tokuly::school::v1::GetDayResponse>("/tokuly.school.v1.TimetableService/GetDay", request);
  }
  ::tokuly::school::v1::ListDaysResponse listDays(const ::tokuly::school::v1::ListDaysRequest& request) {
    return client_.call<::tokuly::school::v1::ListDaysRequest, ::tokuly::school::v1::ListDaysResponse>("/tokuly.school.v1.TimetableService/ListDays", request);
  }
  ::tokuly::school::v1::GetNowResponse getNow(const ::tokuly::school::v1::GetNowRequest& request) {
    return client_.call<::tokuly::school::v1::GetNowRequest, ::tokuly::school::v1::GetNowResponse>("/tokuly.school.v1.TimetableService/GetNow", request);
  }
  ::tokuly::school::v1::ListFriendTimetablesResponse listFriendTimetables(const ::tokuly::school::v1::ListFriendTimetablesRequest& request) {
    return client_.call<::tokuly::school::v1::ListFriendTimetablesRequest, ::tokuly::school::v1::ListFriendTimetablesResponse>("/tokuly.school.v1.TimetableService/ListFriendTimetables", request);
  }
  ::tokuly::school::v1::GetFriendTimetableResponse getFriendTimetable(const ::tokuly::school::v1::GetFriendTimetableRequest& request) {
    return client_.call<::tokuly::school::v1::GetFriendTimetableRequest, ::tokuly::school::v1::GetFriendTimetableResponse>("/tokuly.school.v1.TimetableService/GetFriendTimetable", request);
  }
  ::tokuly::school::v1::CopyFriendTimetableResponse copyFriendTimetable(const ::tokuly::school::v1::CopyFriendTimetableRequest& request) {
    return client_.call<::tokuly::school::v1::CopyFriendTimetableRequest, ::tokuly::school::v1::CopyFriendTimetableResponse>("/tokuly.school.v1.TimetableService/CopyFriendTimetable", request);
  }
  ::tokuly::school::v1::FindCommonFreePeriodsResponse findCommonFreePeriods(const ::tokuly::school::v1::FindCommonFreePeriodsRequest& request) {
    return client_.call<::tokuly::school::v1::FindCommonFreePeriodsRequest, ::tokuly::school::v1::FindCommonFreePeriodsResponse>("/tokuly.school.v1.TimetableService/FindCommonFreePeriods", request);
  }

 private:
  ::tokuly::Client& client_;
};

}  // namespace v1
}  // namespace school
}  // namespace tokuly

