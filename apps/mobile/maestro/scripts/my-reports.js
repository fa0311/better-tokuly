// Checks that the account the app is signed in as (`output.meToken`, from the arranging script)
// has sent a report: the app's toast goes by itself, the server keeps the report. SERVER comes
// from the command line. (Maestro scripts cannot import each other, so each carries its helper.)
function call(method, body, token) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

// The report is on its way when the sheet closes: asked a few times.
let reports = [];
for (let attempt = 0; attempt < 10 && reports.length === 0; attempt++) {
  reports =
    call("tokuly.engagement.v1.ReportService/ListMyReports", {}, output.meToken).reports || [];
}
if (reports.length === 0) throw new Error("no report reached the server");
output.reportCategory = reports[0].category;
