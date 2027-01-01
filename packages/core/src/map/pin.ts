/**
 * How a person's pin is drawn, the same in both apps. `face` is the size of the avatar, by the
 * name both apps' sizes have, and `points` how wide that is.
 */
export const PIN = { face: "lg", points: 64 } as const;

/**
 * Pins closer than this on screen are drawn as one stack, in MapLibre's points (512 per tile): the
 * width of a face, so two faces that are not a stack never lie on each other.
 */
export const STACK_POINTS: number = PIN.points;

/** Streets are told apart from this zoom on, and there is room for whose pin it is. */
const NAMES_FROM_ZOOM = 13;

/** Whether the pins say whose they are. The one that is open always does. */
export const pinsNamed = (zoom: number): boolean => zoom >= NAMES_FROM_ZOOM;

/**
 * What a friend is up to right now beside where they are: studying, in class, ひま, and their birthday
 * today. Each comes from the list of its own feature, which holds only the friends who show it to the
 * viewer; nothing here decides who may know what. A pin wears the emoji (`pinMarks`), a card says the words.
 */
export interface FriendMark {
  id: "studying" | "class" | "free" | "birthday";
  emoji: string;
  /** In the viewer's language. The room they study or sit in is not named: that is for who goes there. */
  text: string;
  /** Where it opens on the map: the rough area a ひま may carry. */
  path?: string;
}

/**
 * What of them a pin has room for: three. Who studies in a class is said to study; the card says both.
 */
export const pinMarks = (marks: readonly FriendMark[]): FriendMark[] =>
  marks.filter(({ id }) => id !== "class" || !marks.some((other) => other.id === "studying"));
