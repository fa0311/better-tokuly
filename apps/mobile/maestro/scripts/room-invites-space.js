// The space of `room-invites.js`'s account. SERVER comes from the command line.
const response = http.post(`${SERVER}/api/tokuly.spaces.v1.SpaceService/CreateSpace`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${output.meToken}` },
  body: JSON.stringify({ title: "放課後ラジオ", audience: "SPACE_AUDIENCE_PUBLIC" }),
});
if (!response.ok) throw new Error(`CreateSpace: ${response.status} ${response.body}`);
output.space = json(response.body).space.id;
