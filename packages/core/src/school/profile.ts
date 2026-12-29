import type { identity } from "@tokuly/api";

const STUDYING = "school.studying";
const EMOJI: Record<string, string> = { [STUDYING]: "📖", "school.now": "🏫" };

/**
 * The school lines of a profile: 勉強中 and the class the person is in or has next. The server decides which of them
 * the viewer may see. A line leads to its page only where the viewer has something there: a friend's 勉強中 without
 * a room has nothing.
 */
export const schoolLines = (cards: readonly identity.ProfileCard[], isSelf: boolean) =>
  cards
    .filter((card) => card.kind in EMOJI)
    .sort((a, b) => a.order - b.order)
    .map((card) => {
      const studying = card.kind === STUDYING;
      return {
        card,
        studying,
        emoji: studying && card.data.resting === "true" ? "☕" : EMOJI[card.kind],
        leads: card.path !== "" && (isSelf || !studying || Boolean(card.data.room_id)),
      };
    });
