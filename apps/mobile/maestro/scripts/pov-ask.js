// The friend of the arranging script (`output.friendToken`) asks the account the app is signed in
// as for a POV in their conversation (`output.conversation`). SERVER comes from the command line.
// (Maestro scripts cannot import each other, so each carries its helper.)
function call(method, body, token) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const asked = call(
  "tokuly.chat.v1.PovService/RequestPov",
  { conversationId: output.conversation, note: "what do you see?" },
  output.friendToken,
);
output.povRequest = asked.request.id;
