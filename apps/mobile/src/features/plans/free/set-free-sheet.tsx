import { type common, plans } from "@tokuly/api";
import { addDays, combine, formatDay, formatTime, timeOf, todayYmd, ymd } from "@tokuly/core/plans";
import {
  CalendarClock,
  ChevronDown,
  ChevronUp,
  Moon,
  PartyPopper,
  Sun,
  Zap,
} from "lucide-react-native";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { askPermission } from "#/components/permission";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { useFriends } from "#/features/friends/data";
import { FriendPicker } from "#/features/friends/friend-picker";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { usePlanZone } from "../data";
import { AvatarStack } from "../parts";
import { DaySheet, TimeSheet } from "../when-sheets";
import { rememberedAudience, useEndFree, useSetFree } from "./data";

const WINDOWS = [
  { key: "now", window: plans.FreeWindow.NOW, Icon: Zap, tint: "bg-lime" },
  { key: "today", window: plans.FreeWindow.TODAY, Icon: Sun, tint: "bg-sun" },
  { key: "tonight", window: plans.FreeWindow.TONIGHT, Icon: Moon, tint: "bg-sky" },
  { key: "weekend", window: plans.FreeWindow.WEEKEND, Icon: PartyPopper, tint: "bg-pink" },
] as const;

/** What a window of one's own may be, as the server accepts it (`backend/crates/plans/src/free.rs`). */
const MAX_AHEAD_DAYS = 30;
const MAX_LENGTH_DAYS = 14;

type Remembered = Awaited<ReturnType<typeof rememberedAudience>>;

interface SetFreeProps {
  /** The status being changed, if there is one. */
  current: plans.FreeStatus | undefined;
  onClose(): void;
}

/**
 * "ひま！": the sheet that says so. The words, who sees it and a place come first and are
 * optional; a tap on when publishes, so the usual case is two taps. Mounted while open, so its
 * fields start from the status as it is now, or from the audience of last time.
 */
export function SetFreeSheet(props: SetFreeProps) {
  // Read before the sheet opens: one that opened on "all friends" could publish to all of them.
  const [remembered, setRemembered] = useState<Remembered>();
  useEffect(() => {
    let gone = false;
    void rememberedAudience().then((value) => !gone && setRemembered(value));
    return () => {
      gone = true;
    };
  }, []);
  return remembered ? <Fields {...props} remembered={remembered} /> : null;
}

function Fields({ current, onClose, remembered }: SetFreeProps & { remembered: Remembered }) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const friends = useFriends("");
  const set = useSetFree();
  const end = useEndFree();
  const [note, setNote] = useState(current?.note ?? "");
  const [audience, setAudience] = useState(current?.audience || remembered.audience);
  const [chosen, setChosen] = useState<common.UserSummary[] | null>(current?.chosen ?? null);
  const [picking, setPicking] = useState(false);
  const [areaName, setAreaName] = useState(current?.areaName ?? "");
  const [withArea, setWithArea] = useState(Boolean(current?.area));
  const [more, setMore] = useState(Boolean(current?.areaName || current?.area));
  const [custom, setCustom] = useState(false);
  // The friends chosen last time, once the friend list knows who they are.
  const people =
    chosen ??
    (friends.data?.friends ?? []).flatMap(({ user }) =>
      user && remembered.chosenIds.includes(user.id) ? [user] : [],
    );
  const needsPeople = audience === plans.FreeAudience.CHOSEN && people.length === 0;
  const pending = set.isPending ? set.variables.window : undefined;
  const publish = (window: plans.FreeWindow, range?: { from: Date; until: Date }) =>
    set.mutate(
      { window, ...range, note, areaName, withArea, audience, chosen: people },
      { onSuccess: onClose },
    );

  return (
    <Sheet visible onClose={onClose} testID="free-sheet">
      <View className="gap-3 px-2 pt-1">
        <Text accessibilityRole="header" className="text-lg font-black text-ink">
          {current ? t("free.sheet.editTitle") : t("free.sheet.title")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("free.sheet.lead")}</Text>
        <TextField
          testID="free-note"
          label={t("free.sheet.note")}
          placeholder={t("free.sheet.notePlaceholder")}
          value={note}
          onChangeText={setNote}
          maxLength={60}
        />
        <Text className="text-sm font-bold text-ink-soft">{t("free.sheet.audience")}</Text>
        <ChoiceChips<plans.FreeAudience>
          testID="free-audience"
          label={t("free.sheet.audience")}
          value={audience}
          onChange={(value) => {
            setAudience(value);
            if (value === plans.FreeAudience.CHOSEN && people.length === 0) setPicking(true);
          }}
          options={[
            { value: plans.FreeAudience.FRIENDS, label: t("free.audience.friends") },
            { value: plans.FreeAudience.BEST_FRIENDS, label: t("free.audience.best") },
            { value: plans.FreeAudience.CHOSEN, label: t("free.audience.chosen") },
          ]}
        />
        {audience === plans.FreeAudience.CHOSEN && (
          <View className="flex-row items-center gap-3">
            {people.length > 0 && (
              <>
                <AvatarStack users={people} total={people.length} />
                <Text className="shrink text-sm font-bold text-ink">
                  {t("free.audience.chosenCount", { count: people.length })}
                </Text>
              </>
            )}
            <Button
              testID="free-choose"
              variant="secondary"
              size="sm"
              onPress={() => setPicking(true)}
            >
              {t("free.sheet.choose")}
            </Button>
          </View>
        )}
        <Disclosure
          testID="free-place"
          label={t("free.sheet.place")}
          open={more}
          onPress={() => setMore(!more)}
        />
        {more && (
          <View className="gap-2">
            <TextField
              testID="free-area-name"
              label={t("free.sheet.areaName")}
              placeholder={t("free.sheet.areaPlaceholder")}
              value={areaName}
              onChangeText={setAreaName}
              maxLength={40}
            />
            <View className="overflow-hidden rounded-2xl bg-surface-2">
              <SwitchRow
                testID="free-area"
                label={t("free.sheet.area")}
                hint={t("free.sheet.areaHint")}
                value={withArea}
                onChange={(on) => {
                  if (!on) return setWithArea(false);
                  void askPermission("location", { reason: t("free.sheet.areaHint") }).then(
                    setWithArea,
                  );
                }}
              />
            </View>
          </View>
        )}
        <Text className="text-sm font-bold text-ink-soft">{t("free.sheet.when")}</Text>
        {needsPeople && (
          <Text className="text-sm font-bold text-danger">{t("free.sheet.needPeople")}</Text>
        )}
        <View className="-m-1 flex-row flex-wrap">
          {WINDOWS.map(({ key, window, Icon, tint }) => {
            const disabled = set.isPending || needsPeople;
            return (
              <View key={key} className="w-1/2 p-1">
                <Pressable
                  testID={`free-window-${key}`}
                  accessibilityRole="button"
                  accessibilityState={{ disabled, busy: pending === window }}
                  disabled={disabled}
                  onPress={() => publish(window)}
                  className={`min-h-20 justify-center gap-0.5 rounded-2xl border-2 border-ink px-3 py-2 ${tint} ${disabled && pending !== window ? "opacity-50" : ""}`}
                >
                  <View className="flex-row items-center gap-1.5">
                    <Icon size={18} color={INK_ON_BRIGHT} />
                    <Text className="shrink text-base font-black" style={{ color: INK_ON_BRIGHT }}>
                      {t(`free.window.${key}`)}
                    </Text>
                  </View>
                  <Text className="text-xs font-bold" style={{ color: INK_ON_BRIGHT }}>
                    {t(`free.windowHint.${key}`)}
                  </Text>
                </Pressable>
              </View>
            );
          })}
        </View>
        <Disclosure
          testID="free-custom"
          icon={<CalendarClock size={16} color={colors["ink-soft"]} />}
          label={t("free.window.custom")}
          open={custom}
          onPress={() => setCustom(!custom)}
        />
        {custom && (
          <CustomWindow
            loading={pending === plans.FreeWindow.CUSTOM}
            disabled={set.isPending || needsPeople}
            onPublish={(range) => publish(plans.FreeWindow.CUSTOM, range)}
          />
        )}
        {current ? (
          <Button
            testID="free-end"
            variant="secondary"
            loading={end.isPending}
            onPress={() => end.mutate(undefined, { onSuccess: onClose })}
          >
            {t("free.mine.end")}
          </Button>
        ) : (
          <Text className="text-xs text-ink-soft">⏳ {t("free.sheet.expires")}</Text>
        )}
      </View>
      <FriendPicker
        testID="plan-friend"
        visible={picking}
        title={t("free.sheet.chooseTitle")}
        initial={people}
        confirmLabel={t("free.sheet.choose")}
        onConfirm={(users) => {
          setChosen(users);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </Sheet>
  );
}

/** A line that opens what is under it. */
function Disclosure({
  label,
  icon,
  open,
  onPress,
  testID,
}: {
  label: string;
  icon?: ReactNode;
  open: boolean;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  const Arrow = open ? ChevronUp : ChevronDown;
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ expanded: open }}
      hitSlop={8}
      onPress={onPress}
      className="flex-row items-center gap-1.5 self-start py-1"
    >
      {icon}
      <Text className="text-sm font-bold text-ink-soft">{label}</Text>
      <Arrow size={16} color={colors["ink-soft"]} />
    </Pressable>
  );
}

type Edge = "from" | "until";

/** A window of one's own: from when until when, on the account's clock, and the button that says so. */
function CustomWindow({
  loading,
  disabled,
  onPublish,
}: {
  loading: boolean;
  disabled: boolean;
  onPublish(range: { from: Date; until: Date }): void;
}) {
  const { t, i18n } = useTranslation("plans");
  const zone = usePlanZone();
  const [range, setRange] = useState(() => {
    const from = new Date(Math.ceil(Date.now() / 900_000) * 900_000);
    return { from, until: new Date(from.getTime() + 3 * 3_600_000) };
  });
  const [picking, setPicking] = useState<{ edge: Edge; part: "day" | "time" } | null>(null);
  const today = todayYmd(zone);
  // A new start keeps the length; an end stays after the start.
  const put = (edge: Edge, day: string, time: string) => {
    const date = combine(day, time, zone);
    if (!date) return;
    setRange((now) =>
      edge === "from"
        ? {
            from: date,
            until: new Date(date.getTime() + now.until.getTime() - now.from.getTime()),
          }
        : { ...now, until: date },
    );
  };
  const edge = picking?.edge ?? "from";
  const value = range[edge];
  const day = ymd(value, zone);

  return (
    <View className="gap-3 rounded-2xl bg-surface-2 p-3">
      {(["from", "until"] as const).map((item) => (
        <View key={item} className="flex-row items-center gap-2">
          <Text className="w-14 text-sm font-bold text-ink-soft">{t(`free.sheet.${item}`)}</Text>
          {(["day", "time"] as const).map((part) => (
            <Pressable
              key={part}
              testID={`free-${item}-${part}`}
              accessibilityRole="button"
              onPress={() => setPicking({ edge: item, part })}
              className="min-h-11 flex-1 justify-center rounded-xl border-2 border-line bg-surface px-3"
            >
              <Text className="font-bold text-ink">
                {part === "day"
                  ? formatDay(ymd(range[item], zone), i18n.language, today)
                  : formatTime(range[item], i18n.language, zone)}
              </Text>
            </Pressable>
          ))}
        </View>
      ))}
      <Button
        testID="free-publish-custom"
        variant="lime"
        block
        loading={loading}
        disabled={disabled}
        onPress={() => onPublish(range)}
      >
        {t("free.sheet.publishCustom")}
      </Button>
      <DaySheet
        visible={picking?.part === "day"}
        title={t(`free.sheet.${edge}`)}
        value={day}
        today={today}
        minDay={edge === "from" ? today : ymd(range.from, zone)}
        maxDay={
          edge === "from"
            ? addDays(today, MAX_AHEAD_DAYS)
            : addDays(ymd(range.from, zone), MAX_LENGTH_DAYS)
        }
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(chosen) => put(edge, chosen, timeOf(value, zone))}
        onClose={() => setPicking(null)}
      />
      <TimeSheet
        visible={picking?.part === "time"}
        title={t(`free.sheet.${edge}`)}
        date={day}
        value={timeOf(value, zone)}
        zone={zone}
        confirmLabel={t("picker.confirm")}
        onChange={(time) => put(edge, day, time)}
        onClose={() => setPicking(null)}
      />
    </View>
  );
}
