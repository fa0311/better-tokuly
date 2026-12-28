// Ends the links of `room-links.js`. SERVER comes from the command line.
for (const { room, inviteId } of Object.values(output.links)) {
  const response = http.post(`${SERVER}/api/tokuly.invites.v1.RoomInviteService/RevokeRoomInvite`, {
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${output.friendToken}`,
    },
    body: JSON.stringify({ room, inviteId }),
  });
  if (!response.ok) throw new Error(`RevokeRoomInvite: ${response.status} ${response.body}`);
}
