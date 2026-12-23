import { groupInvites } from "@tokuly/api";
import { api } from "#/lib/api";

/**
 * The client of a group's invites, apart from the others (`./api`): the signed-in layout loads
 * those on every page, and this one's description only the pages that show an invite.
 */
export const inviteClient = () => api().service(groupInvites.GroupInviteService);
