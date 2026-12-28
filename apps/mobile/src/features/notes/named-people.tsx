import { useQuery } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { idsAfterPick, peopleNamed } from "@tokuly/core/friends";
import { useState } from "react";
import { NotRead, notRead } from "#/components/page";
import { PeoplePicker } from "#/components/people-picker";
import { profileClient } from "#/lib/api";

/** The people a note names, picked. A note and its draft keep their IDs: who they are is read once. */
export function NamedPeople({
  userIds,
  onChange,
}: {
  userIds: readonly string[];
  onChange(userIds: string[]): void;
}) {
  const [first] = useState(userIds);
  const named = useQuery(peopleNamed(profileClient, first));
  const [met, setMet] = useState<readonly common.UserSummary[]>([]);
  if (notRead(named)) return <NotRead compact query={named} />;
  const known = new Map([...(named.data ?? []), ...met].map((user) => [user.id, user]));
  const shown = userIds.flatMap((id) => known.get(id) ?? []);
  return (
    <PeoplePicker
      testID="audience-person"
      picked={shown}
      onChange={(picked) => {
        setMet([...met, ...picked]);
        onChange(idsAfterPick(userIds, shown, picked));
      }}
      className="h-64"
    />
  );
}
