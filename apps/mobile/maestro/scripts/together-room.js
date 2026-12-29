// The stranger opens a public room and the friend goes in to listen (accounts of
// together-world.js). Neither connects to its audio, and the server counts them as gone after
// `TOKULY_SPACES_CONNECT_GRACE_SECONDS` (45 s), so this runs right before the flow looks, and
// the friend comes in again while it waits (friends-room-shown.yaml). With HIDE the friend stops
// showing that they are online instead.
function call(method, body, token) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

if (HIDE === "yes") {
  call(
    "tokuly.identity.v1.AccountService/UpdateSettings",
    { privacyChange: { shareOnlineStatus: false } },
    output.friendToken,
  );
} else {
  const { space } = call(
    "tokuly.spaces.v1.SpaceService/CreateSpace",
    { title: "e2e radio", audience: "SPACE_AUDIENCE_PUBLIC" },
    output.hostToken,
  );
  call("tokuly.spaces.v1.SpaceService/JoinSpace", { spaceId: space.id }, output.friendToken);
  output.room = space.id;
}
