import { announcements } from "@tokuly/core/notifications/announce";
import { toast } from "sonner";

/** The toasts that announce an inbox entry: they go once it is read, or its request is answered. */
export const { noteAnnounced, dismissAnnounced, requestAnswered } = announcements((id) =>
  toast.dismiss(id),
);
