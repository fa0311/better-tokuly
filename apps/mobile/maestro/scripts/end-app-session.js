// Signs the app out from another device: every session of the account but the one TOKEN is of.
function call(method, body) {
  const response = http.post(`${SERVER}/api/tokuly.identity.v1.AccountService/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const others = call("ListSessions", {}).sessions.filter((session) => !session.current);
if (others.length === 0) throw new Error("the app has no session");
for (const session of others) call("RevokeSession", { sessionId: session.id });
