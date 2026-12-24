import { useQuery } from "@tanstack/react-query";
import { offers } from "@tokuly/core/actions";
import { startPeople } from "@tokuly/core/plans";
import { useState } from "react";
import { onDemand } from "#/components/on-demand";
import { MenuAt } from "#/components/ui/menu";
import { type ActionRuns, useSlotMenu } from "#/features/engagement/action-tiles";
import { useToday } from "#/features/moments/api";
import { openCompose } from "#/features/notes/compose-store";
import { useHangouts, useSpacesConfig } from "#/features/spaces/api";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { type PageSubject, useCreate } from "./store";

const CreateStoryDialog = onDemand(
  () => import("#/features/stories/create").then((module) => module.CreateStoryDialog),
  "toast",
  "nothing",
);
const CheckInDialog = onDemand(
  () => import("#/features/places/check-in-dialog").then((module) => module.CheckInDialog),
  "toast",
  "nothing",
);
const HangoutForm = onDemand(
  () => import("#/features/spaces/hangout/hangout-form").then((module) => module.HangoutForm),
  "toast",
  "nothing",
);

/** Everything the viewer can make now (`me` of `@tokuly/core/actions`), and the forms with no page of their own. */
export function CreateSheet() {
  const { t } = useTranslation("common");
  const { open, anchor, subject } = useCreate();
  const [form, setForm] = useState<"story" | "checkIn" | "hangout">();
  const { here, group, community, friend, note } = subject;

  const today = useToday().data;
  const hangouts = useHangouts().data?.hangouts;
  const most = useSpacesConfig().data?.maxHangouts;

  const { front } = offers(
    "me",
    { here, group, community, friend: friend && { id: friend.id, handle: friend.handle } },
    {
      today,
      hangouts:
        hangouts && most !== undefined
          ? { owned: hangouts.filter((hangout) => hangout.viewer?.owner).length, most }
          : undefined,
    },
    { surface: "createSheet", client: "web" },
  );
  const runs: ActionRuns = {
    note: () => openCompose({ ...note, place: here }),
    story: () => setForm("story"),
    checkIn: () => setForm("checkIn"),
    hangout: () => setForm("hangout"),
  };
  const actions = useSlotMenu(front, runs);
  const done = () => setForm(undefined);
  return (
    <>
      <MenuAt
        open={open}
        onOpenChange={(next) => useCreate.setState({ open: next })}
        anchor={anchor}
        side="right"
        align="start"
        title={t("actions.create")}
        actions={actions}
      />
      {form === "story" && <CreateStoryDialog onClose={done} />}
      {form === "checkIn" && <CheckInDialog open onOpenChange={done} />}
      {form === "hangout" && <NewHangout group={group} friend={friend} onClose={done} />}
    </>
  );
}

/** A hangout started with the friend, or with one's friends in the group, chosen already. */
function NewHangout({
  group,
  friend,
  onClose,
}: Pick<PageSubject, "group" | "friend"> & { onClose(): void }) {
  const people = useQuery(startPeople(api, { group }, useMe()?.user?.id));
  if (group && people.isPending) return null;
  return (
    <HangoutForm
      open
      onOpenChange={onClose}
      invited={friend ? [friend] : (people.data?.friends ?? [])}
    />
  );
}
