// Checks that the note of the arranging script (`output.mineId`) is for friends only now: the
// app's toast goes by itself, the server keeps the audience. SERVER comes from the command line.
// (Maestro scripts cannot import each other, so each carries its helper.)
function call(method, body, token) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

// The change is on its way when the sheet closes: asked a few times.
let visibility = "";
for (let attempt = 0; attempt < 10 && visibility !== "VISIBILITY_FRIENDS"; attempt++) {
  visibility = call(
    "tokuly.notes.v1.NoteService/GetNote",
    { noteId: output.mineId },
    output.meToken,
  ).note.visibility;
}
if (visibility !== "VISIBILITY_FRIENDS") throw new Error(`the note is still ${visibility}`);
