import type { FriendMark } from "@tokuly/core/map";
import { create } from "zustand";

type Marks = Readonly<Record<string, readonly FriendMark[]>>;

const useMarks = create<{ marks: Marks }>()(() => ({ marks: {} }));

/**
 * What the friends are up to beside where they are, by user ID. `MarksReader` fills it once the map is there; until
 * then, and for who has none, it is quiet: a pin without a mark says nothing.
 */
export const useFriendMarks = (): Marks => useMarks(({ marks }) => marks);

export const setFriendMarks = (marks: Marks): void => useMarks.setState({ marks });
