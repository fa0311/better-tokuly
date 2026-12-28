// The friend of `live-friends.js` opens a poll in their stream.
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

call(
  "tokuly.live.v1.LivePollService/CreatePoll",
  {
    streamId: output.stream,
    question: "snack?",
    options: ["crepe", "taiyaki"],
    durationSeconds: 300,
  },
  output.friendToken,
);
