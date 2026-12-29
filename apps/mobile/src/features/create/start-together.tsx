import type { common } from "@tokuly/api";
import { START_IDS, type StartKind, TOGETHER_KINDS } from "@tokuly/core/spaces";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { Sheet } from "#/components/sheet";
import { NewRoomFields } from "#/features/school/new-room";
import { NewHangoutFields } from "#/features/spaces/hangout-form";
import { SpaceFields } from "#/features/spaces/space-form";
import { NewPartyFields, type PartyOf } from "#/features/video/party/party-form";

/** What the one form that starts being together opens with. */
export interface Starting {
  /** What is chosen already; it can still be changed. */
  kind: StartKind;
  /** A room is planned rather than opened now. */
  later?: boolean;
  /** Who is asked along already. */
  invited?: common.UserSummary[];
  /** The video the form was opened beside. */
  party?: PartyOf;
}

const EMOJI = Object.fromEntries(TOGETHER_KINDS.map(({ id, emoji }) => [id, emoji]));

/**
 * The one form that starts being together, as the web's: what to do first (talk, hang out, study or
 * watch), then what that kind needs. What was written for one kind stays when another is looked at.
 */
export function StartTogether({
  starting,
  onClose,
}: {
  starting: Starting | undefined;
  onClose(): void;
}) {
  return (
    <Sheet visible={starting !== undefined} onClose={onClose} testID="start-together">
      {/* Mounted on every opening, so it starts empty. */}
      {starting && <Kinds starting={starting} onDone={onClose} />}
    </Sheet>
  );
}

function Kinds({ starting, onDone }: { starting: Starting; onDone(): void }) {
  const { t } = useTranslation("spaces");
  const [kind, setKind] = useState(starting.kind);
  const [seen, setSeen] = useState([starting.kind]);
  const { invited, later, party } = starting;
  const { height } = useWindowDimensions();
  const forms = {
    room: () => <SpaceFields schedule={later} invited={invited} onDone={onDone} />,
    hangout: () => <NewHangoutFields invited={invited} onDone={onDone} />,
    study: () => <NewRoomFields invited={invited} onDone={onDone} />,
    party: () => <NewPartyFields of={party} onDone={onDone} />,
  } satisfies Record<StartKind, () => ReactNode>;
  return (
    // As tall as a sheet gets for every kind: the kinds stay where they are when another is chosen.
    <View className="shrink gap-4" style={{ height }}>
      <View className="gap-3 px-3 pt-1">
        <Heading>{t("start.title")}</Heading>
        <View
          accessibilityRole="radiogroup"
          accessibilityLabel={t("start.kind")}
          className="flex-row gap-2"
        >
          {START_IDS.map((id) => (
            <Pressable
              key={id}
              testID={`start-${id}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: id === kind }}
              onPress={() => {
                setKind(id);
                setSeen((before) => (before.includes(id) ? before : [...before, id]));
              }}
              className={`min-h-20 flex-1 items-center justify-center gap-1 rounded-2xl border-2 ${
                id === kind ? "border-ink bg-brand" : "border-line bg-surface active:bg-surface-2"
              }`}
            >
              <Text className="text-2xl">{EMOJI[id]}</Text>
              <Text
                numberOfLines={1}
                className={`text-sm font-black ${id === kind ? "text-on-brand" : "text-ink-soft"}`}
              >
                {t(`start.kinds.${id}`)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      {seen.map((id) => (
        <View key={id} className="shrink" style={id === kind ? undefined : { display: "none" }}>
          {forms[id]()}
        </View>
      ))}
    </View>
  );
}
