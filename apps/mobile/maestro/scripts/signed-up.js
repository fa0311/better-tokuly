// Says that the flow has just made the account `output.handle` by hand, in the app: signs in to it once with a
// header `tools/dev/flow-accounts.mjs` knows, which deletes the run's accounts on a shared server. (What the other
// scripts make it sees by itself.)
const response = http.post(`${SERVER}/api/tokuly.identity.v1.AuthService/SignIn`, {
  headers: { "content-type": "application/json", "x-tokuly-made-by-flow": "account" },
  body: JSON.stringify({ identifier: `${output.handle}@e2e.tokuly.test`, password: PASSWORD }),
});
if (!response.ok) throw new Error(`SignIn: ${response.status} ${response.body}`);
