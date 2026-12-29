import { roomInvites } from "@tokuly/api";
import { api } from "#/lib/api";

/** The links of spaces and study rooms. */
export const roomInviteClient = () => api().service(roomInvites.RoomInviteService);
