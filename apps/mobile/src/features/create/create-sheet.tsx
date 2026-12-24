import { offers } from "@tokuly/core/actions";
import { type Href, router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { useMomentToday } from "#/features/moments/data";
import { composeHref, placeParams } from "#/features/notes/compose-href";
import { useHangouts, useSpacesConfig } from "#/features/spaces/data";
import { HangoutForm } from "#/features/spaces/hangout-form";
import { useCreate } from "./store";

/**
 * The create sheet and the one form without a screen of its own, over any page. Nothing is read
 * before the first press.
 */
export function CreateHost() {
  const open = useCreate((state) => state.open);
  const [pressed, setPressed] = useState(open);
  if (open && !pressed) setPressed(true);
  return pressed && <CreateSheet />;
}

/** Everything the viewer can make now: `me` of `@tokuly/core/actions`, as on the web. */
function CreateSheet() {
  const { t } = useTranslation("common");
  const { open, subject } = useCreate();
  const [startingHangout, setStartingHangout] = useState(false);
  const { here, friend, community, note } = subject;
  const today = useMomentToday().data;
  const hangouts = useHangouts().data?.hangouts;
  const most = useSpacesConfig().data?.maxHangouts;
  const { front } = offers(
    "me",
    { here, community, friend: friend && { id: friend.id, handle: friend.handle } },
    {
      today,
      hangouts:
        hangouts && most !== undefined
          ? { owned: hangouts.filter((hangout) => hangout.viewer?.owner).length, most }
          : undefined,
    },
    { surface: "createSheet", client: "app" },
  );
  const actions = useSlotActions(front, {
    note: () => router.push(composeHref({ ...note, ...(here && placeParams(here)) })),
    story: () => router.push("/stories/new"),
    checkIn: () => router.push("/places/check-in" as Href),
    hangout: () => setStartingHangout(true),
  });
  return (
    <>
      <ActionSheet
        visible={open}
        title={t("actions.create")}
        actions={actions}
        onClose={() => useCreate.setState({ open: false })}
      />
      <HangoutForm
        visible={startingHangout}
        invited={friend && [friend]}
        onClose={() => setStartingHangout(false)}
      />
    </>
  );
}
