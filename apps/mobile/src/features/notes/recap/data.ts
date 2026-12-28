import { feed } from "@tokuly/api";
import { api } from "#/lib/api";

export const recapClient = () => api().service(feed.RecapService);
