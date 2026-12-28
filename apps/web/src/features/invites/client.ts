import { roomInvites } from "@tokuly/api";
import { api } from "#/lib/api";

/** The links of hangouts, spaces and study rooms. */
export const roomInviteClient = () => api().service(roomInvites.RoomInviteService);
