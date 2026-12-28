import { offers } from "@tokuly/core/actions";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActionSheet } from "#/components/action-sheet";
import { useSlotActions } from "#/features/engagement/action-tiles";
import { LeaveDropForm } from "#/features/map/drops/leave";
import { useMomentToday } from "#/features/moments/data";
import { CheckInSheet } from "#/features/places/check-in-sheet";
import { useHangouts, useSpacesConfig } from "#/features/spaces/data";
import { HangoutForm } from "#/features/spaces/hangout-form";
import { making, useCreate } from "./store";

/**
 * The create sheet and the forms without a screen of their own, over any page. Nothing is read
 * before the first press.
 */
export function CreateHost() {
  const open = useCreate((state) => state.open || state.form !== undefined);
  const [pressed, setPressed] = useState(open);
  if (open && !pressed) setPressed(true);
  return pressed && <CreateSheet />;
}

/** Everything the viewer can make now: `me` of `@tokuly/core/actions`, as on the web. */
function CreateSheet() {
  const { t } = useTranslation("common");
  const { open, form, subject } = useCreate();
  const { here, friend, community } = subject;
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
  const actions = useSlotActions(
    front,
    making(() => subject),
  );
  const done = () => useCreate.setState({ form: undefined });
  return (
    <>
      <ActionSheet
        visible={open}
        title={t("actions.create")}
        actions={actions}
        onClose={() => useCreate.setState({ open: false })}
      />
      <HangoutForm visible={form === "hangout"} invited={friend && [friend]} onClose={done} />
      <CheckInSheet visible={form === "checkIn"} onClose={done} />
      {here && <LeaveDropForm visible={form === "drop"} spot={here} onClose={done} />}
    </>
  );
}
