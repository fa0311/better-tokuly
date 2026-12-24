// Arranges state through the API (Connect RPC with JSON), the way the web's browser tests
// do. SERVER comes from the command line, PASSWORD from the flow. (Maestro scripts cannot
// import each other, so each one carries these two helpers.)
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

function signUp(prefix) {
  const handle = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const response = call("tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: `${prefix} ${handle.slice(-4)}`,
    birthdate: "2007-05-05",
    acceptTerms: true,
    client: { deviceId: `maestro-${handle}` },
  });
  return { handle, token: response.accessToken, id: response.me.user.id };
}

// `me` and a `friend` who made a place in Shibuya for everyone; `at` is a point nobody named.
const me = signUp(PREFIX || "me");
const friend = signUp(PREFIX || "fr");
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: friend.id }, me.token);
call("tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.id }, friend.token);

output.me = me.handle;
output.friend = friend.handle;
output.at = "35.6586,139.7454";
output.place = call(
  "tokuly.geo.v1.PlaceService/CreatePlace",
  {
    name: "たまり場",
    label: "PLACE_LABEL_CUSTOM",
    center: { lat: 35.6595, lng: 139.7005 },
    visibility: "VISIBILITY_PUBLIC",
  },
  friend.token,
).place.id;
