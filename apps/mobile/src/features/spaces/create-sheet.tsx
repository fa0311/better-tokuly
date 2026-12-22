import { useQueryClient } from "@tanstack/react-query";
import { fromDate, spaces } from "@tokuly/api";
import { DEFAULT_TIME_ZONE } from "@tokuly/core/format";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { dayLabel } from "@tokuly/core/school";
import { parseTags, rememberSpace, spacesKeys } from "@tokuly/core/spaces";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { PickerSheet } from "#/components/picker-sheet";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { spaceClient, useSpacesConfig } from "./data";
import { createSpaceNow } from "./session";

const CHOICES = [
  { audience: spaces.SpaceAudience.FRIENDS, key: "friends" },
  { audience: spaces.SpaceAudience.PUBLIC, key: "public" },
] as const;

const HOUR = 3_600_000;

/** The next full hour at least half an hour away, as the web suggests. */
function suggestedStart(now: number): Date {
  return new Date(Math.ceil((now + HOUR / 2) / HOUR) * HOUR);
}

/**
 * Opens a room on the spot, or plans one ahead (`later`): what it is about,
 * its tags, who may come in and, when planned, the day and the time.
 */
export function CreateSheet({
  visible,
  onClose,
  initialMode = "now",
}: {
  visible: boolean;
  onClose(): void;
  initialMode?: "now" | "later";
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="spaces-create-sheet">
      {/* Mounted on every opening, so it starts empty. */}
      {visible && <Fields initialMode={initialMode} onDone={onClose} />}
    </Sheet>
  );
}

function Fields({ initialMode, onDone }: { initialMode: "now" | "later"; onDone(): void }) {
  const { t, i18n } = useTranslation("spaces");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const config = useSpacesConfig().data;
  const me = useMe();
  const zone = me?.timeZone || DEFAULT_TIME_ZONE;
  // Under 16 a room is not opened to everyone (the server keeps it for friends).
  const choices = me?.publicPostingLimited
    ? CHOICES.filter((choice) => choice.audience !== spaces.SpaceAudience.PUBLIC)
    : CHOICES;
  const [mode, setMode] = useState(initialMode);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState("");
  const [audience, setAudience] = useState<spaces.SpaceAudience>(spaces.SpaceAudience.FRIENDS);
  const [day, setDay] = useState(() => ymd(suggestedStart(Date.now()), zone));
  const [time, setTime] = useState(() => timeOf(suggestedStart(Date.now()), zone));
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const [busy, setBusy] = useState(false);
  const maxDays = config?.maxScheduleDays || 30;
  const at = combine(day, time, zone);

  const start = async () => {
    setBusy(true);
    const space = await createSpaceNow(queryClient, title.trim(), audience, parseTags(tags));
    setBusy(false);
    if (!space) return;
    onDone();
    router.push(`/spaces/${space.id}`);
  };
  const schedule = async () => {
    if (!at) return;
    setBusy(true);
    try {
      const answer = await asAccount(() =>
        spaceClient().createSpace({
          title: title.trim(),
          tags: parseTags(tags),
          audience,
          scheduledAt: fromDate(at),
        }),
      );
      const space = answer?.space;
      if (!space) return;
      // A room just made: nothing reads it yet.
      rememberSpace(queryClient, space);
      void queryClient.invalidateQueries({ queryKey: spacesKeys.lists });
      toast.success(t("toast.scheduled"));
      onDone();
      router.push(`/spaces/${space.id}`);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <View className="gap-4 px-3 pt-1">
      <Text className="text-xl font-black text-ink">{t("form.createTitle")}</Text>
      <View className="flex-row gap-2">
        {(["now", "later"] as const).map((choice) => {
          const chosen = mode === choice;
          return (
            <Pressable
              key={choice}
              testID={`spaces-create-${choice}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: chosen }}
              onPress={() => setMode(choice)}
              className={`flex-1 rounded-2xl px-3 py-3 ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
              style={chosen ? sticker(colors, "sm") : undefined}
            >
              <Text className="text-center text-sm font-black text-ink">{t(`form.${choice}`)}</Text>
            </Pressable>
          );
        })}
      </View>
      <TextField
        testID="spaces-create-title"
        label={t("form.title")}
        placeholder={t("form.titlePlaceholder")}
        value={title}
        onChangeText={setTitle}
        maxLength={80}
      />
      <TextField
        testID="spaces-create-tags"
        label={t("form.tags")}
        placeholder={t("form.tagsPlaceholder")}
        hint={t("form.tagsHint", { count: config?.maxTags || 5 })}
        value={tags}
        autoCapitalize="none"
        onChangeText={setTags}
      />
      <View className="gap-2">
        <Text className="text-sm font-black text-ink">{t("form.audience")}</Text>
        <View className="flex-row gap-2">
          {choices.map((choice) => {
            const chosen = audience === choice.audience;
            return (
              <Pressable
                key={choice.key}
                testID={`spaces-audience-${choice.key}`}
                accessibilityRole="radio"
                accessibilityState={{ selected: chosen }}
                onPress={() => setAudience(choice.audience)}
                className={`flex-1 rounded-2xl px-3 py-3 ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
                style={chosen ? sticker(colors, "sm") : undefined}
              >
                <Text className="text-center text-sm font-black text-ink">
                  {t(`audience.${choice.key}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <Text className="text-xs text-ink-soft">
          {t(
            `form.audienceHint.${audience === spaces.SpaceAudience.PUBLIC ? "public" : "friends"}`,
          )}
        </Text>
      </View>
      {mode === "later" && (
        <Field
          label={`${t("form.date")} / ${t("form.time")}`}
          hint={t("form.laterHint", { days: maxDays })}
        >
          <View className="flex-row gap-2">
            <Pressable
              testID="spaces-create-day"
              accessibilityRole="button"
              accessibilityLabel={t("form.date")}
              onPress={() => setPicking("date")}
              className="min-h-12 flex-1 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
            >
              <Text className="text-base font-bold text-ink">{dayLabel(day, i18n.language)}</Text>
            </Pressable>
            <Pressable
              testID="spaces-create-time"
              accessibilityRole="button"
              accessibilityLabel={t("form.time")}
              onPress={() => setPicking("time")}
              className="min-h-12 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
            >
              <Text className="text-base font-bold text-ink">{time}</Text>
            </Pressable>
          </View>
        </Field>
      )}
      <Button
        testID="spaces-create-start"
        size="lg"
        block
        loading={busy}
        disabled={title.trim() === "" || (mode === "later" && !at)}
        onPress={() => void (mode === "now" ? start() : schedule())}
      >
        {t(mode === "now" ? "form.start" : "form.schedule")}
      </Button>
      <PickerSheet
        testID="spaces-create"
        visible={picking !== null}
        title={t(picking === "time" ? "form.time" : "form.date")}
        value={at ?? suggestedStart(Date.now())}
        zone={zone}
        mode={picking ?? "date"}
        minimumDate={new Date()}
        maximumDate={new Date(Date.now() + maxDays * 86_400_000)}
        confirmLabel={t("picker.confirm")}
        onSelect={(picked) =>
          picking === "time" ? setTime(timeOf(picked, zone)) : setDay(ymd(picked, zone))
        }
        onClose={() => setPicking(null)}
      />
    </View>
  );
}
