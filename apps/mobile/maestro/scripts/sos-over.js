// The friend of `sos.js` ends their SOS (SERVER, SOS and TOKEN come from the flow).
const response = http.post(`${SERVER}/api/tokuly.geo.v1.SafetyService/ResolveSos`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${TOKEN}` },
  body: JSON.stringify({ sosId: SOS }),
});
if (!response.ok) throw new Error(`ResolveSos: ${response.status} ${response.body}`);
