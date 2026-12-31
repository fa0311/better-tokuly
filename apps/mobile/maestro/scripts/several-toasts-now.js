// The friends whose study rooms `several-toasts.js` or `toasts.js` made invite the person at the app, one right
// after the other: each invitation is a toast with a button.
function call(method, body, token) {
  const response = http.post(`${SERVER}/api/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const rooms = JSON.parse(output.rooms);

// What came before the app is connected is counted in its inbox and told in no toast, and on a slow machine the map
// is there seconds earlier. A friend sees the person online from then on.
const online = () =>
  (call("tokuly.social.v1.FriendService/ListFriends", {}, rooms[0].token).friends || []).some(
    (friend) => friend.user.id === output.id && friend.online,
  );
const connectedBy = Date.now() + 30000;
while (!online()) {
  if (Date.now() > connectedBy) throw new Error("the app did not connect within 30 seconds");
  // Maestro's scripts have no timers.
  for (const until = Date.now() + 250; Date.now() < until; );
}

for (const { id, token } of rooms)
  call(
    "tokuly.school.v1.StudyRoomService/InviteToStudyRoom",
    { roomId: id, userIds: [output.id] },
    token,
  );
