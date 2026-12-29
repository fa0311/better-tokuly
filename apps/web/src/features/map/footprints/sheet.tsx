import { useQuery } from "@tanstack/react-query";
import { personQuery } from "@tokuly/core/profile";
import { useState } from "react";
import { useNameOf } from "#/components/identity";
import { Tabs } from "#/components/ui/tabs";
import { FIRST_BOARD } from "#/features/footprints/leaderboard";
import { MyNumbers, type NumbersPart, PersonNumbers } from "#/features/footprints/numbers";
import { profileClient } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useFootprints } from "../footprints-layer";
import { MapSheet } from "../sheet";
import { useMapUi } from "../ui-store";

/**
 * The numbers of the あしあと the map shows: one's own in tabs, or the person's whose layer it is.
 * `standing`: beside a wide map, where it is there as long as the layer is.
 */
export function FootprintsSheet({ standing }: { standing: boolean }) {
  const { t } = useTranslation(["footprints", "map"]);
  const nameOf = useNameOf();
  const close = useMapUi((state) => state.close);
  const { of } = useFootprints();
  const [part, setPart] = useState<NumbersPart>("record");
  // Kept here: each part of the sheet is a view of its own, gone when another one is shown.
  const [board, setBoard] = useState(FIRST_BOARD);
  const person = of !== undefined && of !== "me" && of !== "all" ? of : "";
  const { data } = useQuery({ ...personQuery(profileClient, person), enabled: person !== "" });
  const name = nameOf({ user: data?.profile?.user });
  return (
    <MapSheet
      testId="footprints-sheet"
      title={person && name ? t("friend.title", { name }) : t("title")}
      leading={<span className="text-2xl">👣</span>}
      onClose={standing ? undefined : close}
      // Somebody in the ranking: their numbers take the place of the ranking, as in the app.
      named
      tall
      view={person || part}
      tabs={
        !person && (
          <div className="px-4 pb-2">
            <Tabs<NumbersPart>
              items={[
                { value: "record", label: t("map:footprints.numbers") },
                { value: "regions", label: t("leaderboard.region") },
                { value: "ranking", label: t("leaderboard.title") },
              ]}
              value={part}
              onChange={setPart}
            />
          </div>
        )
      }
    >
      {person ? (
        <PersonNumbers key={person} userId={person} />
      ) : (
        <MyNumbers
          part={part}
          board={board}
          onBoard={setBoard}
          onRegion={(regionId) => {
            setBoard({ ...board, regionId });
            setPart("ranking");
          }}
        />
      )}
    </MapSheet>
  );
}
