import { useQueryClient } from "@tanstack/react-query";
import { applyCounters, engagementKeys, rereadCounters } from "@tokuly/core/engagement";
import { rereadOnWelcome } from "@tokuly/core/query";
import { useEffect } from "react";
import { realtime } from "#/lib/realtime";

/**
 * Applies the counts pushed for the subjects on screen (`useSubjectLive`, and the topics notes
 * follow) to the engagement held here. After a gap in the connection the engagement on screen is
 * read again: counts that changed in between were missed.
 */
export default function EngagementBackground() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const client = realtime();
    const off = client.onFrame(({ body }) => {
      if (body.case !== "engagement") return;
      const { subject, event } = body.value;
      if (subject && event.case === "countersChanged")
        applyCounters(queryClient, subject.type, subject.id, event.value);
      if (subject && event.case === "countersOutdated")
        void rereadCounters(queryClient, subject.type, subject.id);
    });
    const stop = rereadOnWelcome(queryClient, client, [engagementKeys.subjects]);
    return () => {
      off();
      stop();
    };
  }, [queryClient]);
  return null;
}
