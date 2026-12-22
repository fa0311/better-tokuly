import { live } from "@tokuly/api";
import { boundedNumber } from "@tokuly/core/live";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { SwitchRow } from "#/components/form-rows";
import { Field, TextField } from "#/components/text-field";

const { GoalKind } = live;

/** A whole number within bounds. What is typed stays as typed until the field is left. */
function NumberField({
  label,
  hint,
  value,
  min,
  max,
  onChange,
  testID,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange(value: number): void;
  testID: string;
}) {
  const [typed, setTyped] = useState<string>();
  return (
    <TextField
      testID={testID}
      label={label}
      hint={hint}
      value={typed ?? String(value)}
      keyboardType="number-pad"
      maxLength={String(max).length}
      onChangeText={(text) => {
        setTyped(text);
        // An empty field, or one still too small, is a number on its way.
        if (/^\d+$/.test(text) && Number(text) >= min) onChange(boundedNumber(text, min, max));
      }}
      onBlur={() => setTyped(undefined)}
    />
  );
}

const Switches = ({ children }: { children: React.ReactNode }) => (
  <View className="overflow-hidden rounded-card bg-surface-2">{children}</View>
);

/** The options of a widget, by its kind (the same as the web's configurator). */
export function OverlaySettingsFields({
  settings,
  onChange,
}: {
  settings: live.OverlaySettings;
  onChange(next: live.OverlaySettings): void;
}) {
  const { t } = useTranslation("live");
  const widget = settings.widget;
  const put = (next: live.OverlaySettings["widget"]) => onChange({ ...settings, widget: next });

  if (widget.case === "chatBox") {
    const value = widget.value;
    const set = (patch: Partial<live.ChatBoxSettings>) =>
      put({ case: "chatBox", value: { ...value, ...patch } });
    return (
      <>
        <NumberField
          testID="overlay-max-messages"
          label={t("overlays.chatBox.maxMessages")}
          value={value.maxMessages || 20}
          min={1}
          max={50}
          onChange={(maxMessages) => set({ maxMessages })}
        />
        <NumberField
          testID="overlay-fade"
          label={t("overlays.chatBox.fadeSeconds")}
          hint={t("overlays.chatBox.fadeHint")}
          value={value.fadeSeconds}
          min={0}
          max={600}
          onChange={(fadeSeconds) => set({ fadeSeconds })}
        />
        <Switches>
          <SwitchRow
            testID="overlay-avatars"
            label={t("overlays.chatBox.avatars")}
            value={!value.hideAvatars}
            onChange={(shown) => set({ hideAvatars: !shown })}
          />
          <SwitchRow
            testID="overlay-badges"
            label={t("overlays.chatBox.badges")}
            value={!value.hideBadges}
            onChange={(shown) => set({ hideBadges: !shown })}
          />
          <SwitchRow
            testID="overlay-stamps"
            label={t("overlays.chatBox.stamps")}
            value={!value.hideStamps}
            onChange={(shown) => set({ hideStamps: !shown })}
          />
          <SwitchRow
            testID="overlay-gifts"
            label={t("overlays.chatBox.gifts")}
            value={!value.hideGifts}
            onChange={(shown) => set({ hideGifts: !shown })}
          />
        </Switches>
      </>
    );
  }

  if (widget.case === "alertBox") {
    const value = widget.value;
    const set = (patch: Partial<live.AlertBoxSettings>) =>
      put({ case: "alertBox", value: { ...value, ...patch } });
    return (
      <>
        <Switches>
          <SwitchRow
            testID="overlay-gifts"
            label={t("overlays.alertBox.gifts")}
            value={!value.hideGifts}
            onChange={(shown) => set({ hideGifts: !shown })}
          />
          <SwitchRow
            testID="overlay-subscribers"
            label={t("overlays.alertBox.subscribers")}
            value={!value.hideSubscribers}
            onChange={(shown) => set({ hideSubscribers: !shown })}
          />
          <SwitchRow
            testID="overlay-raids"
            label={t("overlays.alertBox.raids")}
            value={!value.hideRaids}
            onChange={(shown) => set({ hideRaids: !shown })}
          />
        </Switches>
        <NumberField
          testID="overlay-min-coins"
          label={t("overlays.alertBox.minCoins")}
          value={Number(value.minGiftCoins)}
          min={0}
          max={100_000}
          onChange={(coins) => set({ minGiftCoins: BigInt(coins) })}
        />
        <NumberField
          testID="overlay-duration"
          label={t("overlays.alertBox.duration")}
          value={value.durationSeconds || 6}
          min={2}
          max={30}
          onChange={(durationSeconds) => set({ durationSeconds })}
        />
        <TextField
          testID="overlay-gift-text"
          label={t("overlays.alertBox.giftTemplate")}
          hint={t("overlays.alertBox.templateHint")}
          maxLength={200}
          value={value.giftTemplate}
          onChangeText={(giftTemplate) => set({ giftTemplate })}
        />
        <TextField
          testID="overlay-subscriber-text"
          label={t("overlays.alertBox.subscriberTemplate")}
          maxLength={200}
          value={value.subscriberTemplate}
          onChangeText={(subscriberTemplate) => set({ subscriberTemplate })}
        />
        <TextField
          testID="overlay-raid-text"
          label={t("overlays.alertBox.raidTemplate")}
          maxLength={200}
          value={value.raidTemplate}
          onChangeText={(raidTemplate) => set({ raidTemplate })}
        />
      </>
    );
  }

  if (widget.case === "goal") {
    const value = widget.value;
    const set = (patch: Partial<live.GoalSettings>) =>
      put({ case: "goal", value: { ...value, ...patch } });
    return (
      <>
        <Field label={t("overlays.goal.kind")}>
          <ChoiceChips
            testID="overlay-goal-kind"
            label={t("overlays.goal.kind")}
            value={value.kind || GoalKind.COINS}
            onChange={(kind) => set({ kind })}
            options={[
              { value: GoalKind.COINS, label: t("overlays.goal.coins") },
              { value: GoalKind.SUBSCRIBERS, label: t("overlays.goal.subscribers") },
            ]}
          />
        </Field>
        <TextField
          testID="overlay-goal-title"
          label={t("overlays.goal.title")}
          maxLength={60}
          value={value.title}
          onChangeText={(title) => set({ title })}
        />
        <NumberField
          testID="overlay-goal-target"
          label={t("overlays.goal.target")}
          value={Number(value.target)}
          min={1}
          max={1_000_000_000}
          onChange={(target) => set({ target: BigInt(target) })}
        />
        <Switches>
          <SwitchRow
            testID="overlay-numbers"
            label={t("overlays.goal.numbers")}
            value={!value.hideNumbers}
            onChange={(shown) => set({ hideNumbers: !shown })}
          />
        </Switches>
      </>
    );
  }

  if (widget.case === "poll") {
    const value = widget.value;
    const set = (patch: Partial<live.PollWidgetSettings>) =>
      put({ case: "poll", value: { ...value, ...patch } });
    return (
      <Switches>
        <SwitchRow
          testID="overlay-idle"
          label={t("overlays.poll.hideWhenIdle")}
          hint={t("overlays.poll.hideWhenIdleHint")}
          value={value.hideWhenIdle}
          onChange={(hideWhenIdle) => set({ hideWhenIdle })}
        />
        <SwitchRow
          testID="overlay-votes"
          label={t("overlays.poll.voteCounts")}
          value={!value.hideVoteCounts}
          onChange={(shown) => set({ hideVoteCounts: !shown })}
        />
      </Switches>
    );
  }
  return null;
}
