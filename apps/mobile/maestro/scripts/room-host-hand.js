// The friend comes into the room `me` opened in the app and raises a hand (room-host.js has the two).
// (Maestro scripts cannot import each other.)
function call(method, body, token) {
  const response = http.post(`${SERVER}/api/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const SPACES = "tokuly.spaces.v1.SpaceService";
const room = (
  call(`${SPACES}/ListLiveSpaces`, { scope: "LIVE_SCOPE_FRIENDS" }, output.friendToken).spaces || []
).find((space) => space.title === "Host room");
if (!room) throw new Error("the room opened in the app is not among the friend's");
output.room = room.id;
call(`${SPACES}/JoinSpace`, { spaceId: room.id }, output.friendToken);
call(`${SPACES}/SetHandRaised`, { spaceId: room.id, raised: true }, output.friendToken);
