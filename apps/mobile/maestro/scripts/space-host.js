// The friend comes again into the room they are in (space-room.js, together-room.js), as an app
// does whose connection broke. A script speaks HTTP and cannot connect to the audio, so the server
// counts the friend as gone after a while: a flow runs this for as long as it waits for the room.
const response = http.post(`${SERVER}/api/tokuly.spaces.v1.SpaceService/JoinSpace`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${output.friendToken}` },
  body: JSON.stringify({ spaceId: output.room }),
});
if (!response.ok) throw new Error(`JoinSpace: ${response.status} ${response.body}`);
