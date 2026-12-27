import { recountNotes } from "@tokuly/core/notes";
import type { RelationChanged } from "#/seams/relation-changed";
import { loadNote } from "./data";

/** The numbers of the notes held, read again in place. */
export default ((queryClient) => recountNotes(queryClient, loadNote)) satisfies RelationChanged;
