// The person of history-day.js goes on east by bicycle for the last two minutes, 720 m: cells they
// did not have. Run it a few minutes after that script, whose walk ended as it ran.
const from = JSON.parse(output.walkedTo);
const metersToLng = 1 / (111320 * Math.cos((from.lat * Math.PI) / 180));
const start = Date.now() - 2 * 60000;
const samples = [];
for (let index = 1; index <= 12; index++)
  samples.push({
    position: { lat: from.lat, lng: from.lng + index * 60 * metersToLng },
    accuracyMeters: 10,
    speedMps: 6,
    activity: "ACTIVITY_CYCLING",
    recordedAt: new Date(start + index * 10000).toISOString(),
  });
const response = http.post(`${SERVER}/api/tokuly.geo.v1.LocationService/ReportLocations`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${output.meToken}` },
  body: JSON.stringify({ samples }),
});
if (!response.ok) throw new Error(`ReportLocations: ${response.status} ${response.body}`);
