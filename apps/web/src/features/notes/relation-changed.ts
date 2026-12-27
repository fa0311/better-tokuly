import { loadNow } from "#/lib/load-module";
import type { RelationChanged } from "#/seams/relation-changed";

/** The numbers of the notes held, read again in place. */
export default ((queryClient) => {
  loadNow(() => import("./live")).then(
    ({ recountHeldNotes }) => recountHeldNotes(queryClient),
    // Not loaded: the numbers stay as they were until the notes are next read.
    () => {},
  );
}) satisfies RelationChanged;
