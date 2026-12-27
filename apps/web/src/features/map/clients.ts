import { chat, geo, social } from "@tokuly/api";
import { api } from "#/lib/api";

/** Of the map's own calls, apart from its data: what runs on every page needs no more than these. */
export const locationClient = () => api().service(geo.LocationService);
export const tripClient = () => api().service(geo.TripService);
export const safetyClient = () => api().service(geo.SafetyService);
export const dropClient = () => api().service(geo.DropService);
export const placeClient = () => api().service(geo.PlaceService);
export const friendClient = () => api().service(social.FriendService);
export const conversationClient = () => api().service(chat.ConversationService);
export const interactionClient = () => api().service(social.InteractionService);
