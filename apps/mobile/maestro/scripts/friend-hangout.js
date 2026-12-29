// The friend walks into their hangout, through the API (Connect RPC with JSON). Without a phone that
// speaks there the server lets them go again after a while, so a flow asks for it when it looks.
// TOKEN and HANGOUT come from the flow, SERVER from the command line.
const response = http.post(`${SERVER}/api/tokuly.spaces.v1.GroupRoomService/JoinGroupRoom`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ groupId: HANGOUT }),
});
if (!response.ok) throw new Error(`JoinGroupRoom: ${response.status} ${response.body}`);
