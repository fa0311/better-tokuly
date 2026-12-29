import { announcements } from "@tokuly/core/notifications/announce";
import { toast } from "#/components/toast";

/** The toasts that announce an inbox entry: they go once it is read, or its request is answered. */
export const { noteAnnounced, dismissAnnounced, requestAnswered } = announcements(
  (id) => void toast.dismiss(id),
);
