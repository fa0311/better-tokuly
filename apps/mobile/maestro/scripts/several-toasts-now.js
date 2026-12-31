// The friends whose study rooms `several-toasts.js` or `toasts.js` made invite the person at the app, one right
// after the other: each invitation is a toast with a button.
for (const { id, token } of JSON.parse(output.rooms)) {
  const response = http.post(`${SERVER}/api/tokuly.school.v1.StudyRoomService/InviteToStudyRoom`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ roomId: id, userIds: [output.id] }),
  });
  if (!response.ok) throw new Error(`InviteToStudyRoom: ${response.status} ${response.body}`);
}
