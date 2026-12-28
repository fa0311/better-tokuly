import { useQuery } from "@tanstack/react-query";
import { offers } from "@tokuly/core/actions";
import { startPeople } from "@tokuly/core/plans";
import { onDemand } from "#/components/on-demand";
import { MenuAt } from "#/components/ui/menu";
import { useSlotMenu } from "#/features/engagement/action-tiles";
import { useToday } from "#/features/moments/api";
import { useHangouts, useSpacesConfig } from "#/features/spaces/api";
import { api } from "#/lib/api";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { making, type PageSubject, useCreate } from "./store";

const CreateStoryDialog = onDemand(
  () => import("#/features/stories/create").then((module) => module.CreateStoryDialog),
  "toast",
  "nothing",
);
const StartTogether = onDemand(
  () => import("./start-together").then((module) => module.StartTogether),
  "toast",
  "nothing",
);

/** Everything the viewer can make now (`me` of `@tokuly/core/actions`), and the forms with no page of their own. */
export function CreateSheet() {
  const { t } = useTranslation("common");
  const { open, anchor, form, subject } = useCreate();
  const { here, group, community, friend } = subject;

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
  const actions = useSlotMenu(
    front,
    making(() => subject),
  );
  const done = () => useCreate.setState({ form: undefined });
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
  // Unread is quiet: the form opens with nobody chosen, and its picker reads the friends itself.
  const people = useQuery(startPeople(api, { group }, useMe()?.user?.id));
  if (group && people.isPending) return null;
  return (
    <StartTogether
      starting={{ kind: "hangout", invited: friend ? [friend] : (people.data?.friends ?? []) }}
      onOpenChange={onClose}
    />
  );
}
