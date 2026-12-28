import { answers } from "../answers";

/** What あしあと says (`../answers`). */
export const FOOTPRINT_ANSWERS = answers("footprints", {
  "import.started": "done",
  "import.cancelled": "done",
  "import.undone": "done",
  "import.shareSaved": "done",
  "import.accepted": "done",
  "recap.saved": {
    tone: "done",
    only: {
      client: "web",
      because: "the app hands the picture to the share sheet, which says what became of it",
    },
  },
  "levelUp.explorer": "done",
  "levelUp.region": "done",
  "live.newRegion": { tone: "done", step: "live.open" },
  "live.newCells": { tone: "told", step: "live.open" },
});
