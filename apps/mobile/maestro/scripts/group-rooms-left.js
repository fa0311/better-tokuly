// `me` leaves the study room they started from the group, as from another device: it runs on with
// nobody inside. (Maestro scripts cannot import each other.)
const response = http.post(`${SERVER}/api/tokuly.school.v1.StudyRoomService/LeaveStudyRoom`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${output.meToken}` },
  body: "{}",
});
if (!response.ok) throw new Error(`LeaveStudyRoom: ${response.status} ${response.body}`);
