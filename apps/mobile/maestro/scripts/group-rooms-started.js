// The friend opens a study room and a watch party from the group: both run while `me` looks at the group's page. (Maestro scripts cannot import each other.)
function call(method, body) {
  const response = http.post(`${SERVER}/api/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${output.friendToken}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

call("tokuly.school.v1.StudyRoomService/CreateStudyRoom", {
  title: "e2e night study",
  audience: "ROOM_AUDIENCE_INVITED",
  groupId: output.group,
});
const { videos } = call("tokuly.video.v1.VideoFeedService/GetHomeFeed", {});
call("tokuly.video.v1.WatchPartyService/CreateParty", {
  videoId: videos[0].id,
  groupId: output.group,
});
