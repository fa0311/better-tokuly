import { useQuery } from "@tanstack/react-query";
import { feed } from "@tokuly/api";
import { reelTrayQuery } from "@tokuly/core/happenings";
import { api } from "#/lib/api";

export const mapStoryClient = () => api().service(feed.MapStoryService);

export const useStoryTray = (enabled = true) =>
  useQuery({ ...reelTrayQuery(mapStoryClient), enabled });
