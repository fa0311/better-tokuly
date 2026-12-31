import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, type geo, toMillis } from "@tokuly/api";
import type { DecidedList } from "@tokuly/core/decided";
import { compactAge } from "@tokuly/core/format";
import {
  type AlertSpot,
  alertPlaceName,
  alertRow,
  alertSpots,
  alertsChanged,
  createAlert,
  isLabelled,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import type { FoundPlace } from "@tokuly/core/places";
import { BellPlus, MapPinned, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { DecisionPlace, useDecided } from "#/components/decided";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { UserFace, useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead, Section } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { PickPlaceSheet } from "#/features/places/place-finder";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { safetyClient, usePlaceAlerts, words } from "./data";
import { useLocations } from "./locations-store";
import { PanelLoading, PanelSection } from "./panel-parts";
import { SosPanel } from "./sos";

/**
 * "Tell me when A arrives at / leaves B", as the web's `CreateAlertDialog`. With `subject` the
 * friend is fixed (opened from their card); otherwise the form has a field for one.
 */
export function AlertSheet({
  visible,
  onClose,
  subject,
}: {
  visible: boolean;
  onClose(): void;
  subject?: { id: string; name: string };
}) {
  return (
    <Sheet visible={visible} onClose={onClose} testID="alert-sheet">
      {visible && <AlertForm fixed={subject} onDone={onClose} />}
    </Sheet>
  );
}

function AlertForm({ fixed, onDone }: { fixed?: { id: string; name: string }; onDone(): void }) {
  const { t, i18n } = useTranslation(["map", "places"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const own = useLocations((state) => state.own);
  const [picked, setPicked] = useState<common.UserSummary[]>([]);
  const subjectId = fixed?.id ?? picked[0]?.id ?? "";
  const theirs = useLocations((state) => state.friends[subjectId]);
  const [spot, setSpot] = useState<AlertSpot>("home");
  const [trigger, setTrigger] = useState<"arrive" | "leave">("arrive");
  const [recurring, setRecurring] = useState(false);
  const [found, setFound] = useState<FoundPlace>();
  const [finding, setFinding] = useState(false);
  const create = useMutation({
    mutationFn: () =>
      createAlert(queryClient, safetyClient, {
        theirs,
        own,
        subjectId,
        spot,
        found,
        trigger,
        recurring,
        names: { thisSpot: t("safety.thisSpot"), mySpot: t("safety.mySpotName") },
        language: i18n.language,
      }),
    onSuccess: ({ pending }) => {
      say(MAP_ANSWERS, pending ? "safety.createdPending" : "safety.created");
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <ScrollView className="shrink" contentContainerClassName="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Heading>{t("safety.createTitle")}</Heading>
        {fixed && <Text className="text-sm font-bold text-ink">{fixed.name}</Text>}
        <Text className="text-sm text-ink-soft">{t("safety.createLead")}</Text>
      </View>
      {!fixed && (
        <PeopleField
          testID="alert-friend"
          label={t("safety.who")}
          title={t("safety.pickFriend")}
          single
          picked={picked}
          onChange={setPicked}
        />
      )}
      {/* The hint keeps its line: the choice of another place moves nothing below. */}
      <Field label={t("safety.whereLabel")} hint={isLabelled(spot) ? t("safety.labelHint") : " "}>
        <ChoiceChips<AlertSpot>
          wrap
          testID="alert-spot"
          label={t("safety.whereLabel")}
          value={spot}
          onChange={setSpot}
          options={alertSpots({ theirs, own }, found, Date.now()).map(({ value, key, name }) => ({
            value,
            label: key ? words.t(key) : (name ?? ""),
          }))}
        />
        <View className="items-start">
          <Button
            testID="alert-find"
            size="sm"
            variant="secondary"
            icon={<MapPinned size={16} color={colors.ink} />}
            onPress={() => setFinding(true)}
          >
            {t("places:pick.other")}
          </Button>
        </View>
        <PickPlaceSheet
          visible={finding}
          forOthers
          onClose={() => setFinding(false)}
          onPick={(place) => {
            setFound(place);
            setSpot("found");
          }}
        />
      </Field>
      <Field label={t("safety.when")}>
        <ChoiceChips<"arrive" | "leave">
          wrap
          testID="alert-when"
          label={t("safety.when")}
          value={trigger}
          onChange={setTrigger}
          options={[
            { value: "arrive", label: t("safety.arrive") },
            { value: "leave", label: t("safety.leave") },
          ]}
        />
      </Field>
      <Section onSheet>
        <SwitchRow
          testID="alert-recurring"
          label={t("safety.recurring")}
          hint={t("safety.recurringHint")}
          value={recurring}
          onChange={setRecurring}
        />
      </Section>
      <Button
        testID="alert-create"
        size="lg"
        block
        loading={create.isPending}
        disabled={!subjectId}
        onPress={() => create.mutate()}
      >
        {t("safety.create")}
      </Button>
    </ScrollView>
  );
}

function AlertRow({
  alert,
  mine,
  gone = false,
  asked,
}: {
  alert: geo.PlaceAlert;
  mine: boolean;
  /** It was answered, and is no alert any more. */
  gone?: boolean;
  /** The list of those that ask, where an answered one keeps its place. */
  asked?: DecidedList<geo.PlaceAlert>;
}) {
  const said = asked?.saidOf(alert);
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const respond = useMutation({
    mutationFn: (approve: boolean) => {
      const answer = safetyClient().respondPlaceAlert({ alertId: alert.id, approve });
      return asked ? asked.hold(answer, alert) : answer;
    },
    onSuccess: (answer, approve) => {
      asked?.decide(answer.alert ?? alert, t(approve ? "safety.approved" : "safety.declined"));
      alertsChanged(queryClient);
      say(MAP_ANSWERS, approve ? "safety.approved" : "safety.declined");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  const remove = useMutation({
    mutationFn: () => safetyClient().deletePlaceAlert({ alertId: alert.id }),
    onSuccess: () => {
      if (said !== undefined) asked?.decide(alert, t("safety.deleted"));
      alertsChanged(queryClient);
      say(MAP_ANSWERS, "safety.deleted");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  const { other, sentence: key, status, asksMe } = alertRow(alert, mine);
  const sentence = words.t(key, {
    name: nameOf({ user: other }),
    place: alertPlaceName(alert, words),
  });
  const fired = toMillis(alert.lastFiredAt);
  const tone = { active: "bg-mint", pending: "bg-sun" }[status];
  return (
    <View testID="alert-row" className="gap-2 rounded-2xl bg-surface-2 p-3">
      <View className="flex-row items-start gap-3">
        <UserFace user={other} size="sm" />
        <View className="min-w-0 flex-1 gap-1">
          <Text className="text-sm leading-5 font-bold text-ink">{sentence}</Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            {/* One that is no alert any more has no state: the room of the word stays. */}
            <View
              className={`rounded-full px-2 py-0.5 ${tone ?? "bg-surface-3"} ${gone ? "opacity-0" : ""}`}
              accessibilityElementsHidden={gone}
              importantForAccessibility={gone ? "no-hide-descendants" : "auto"}
            >
              <Text
                className={`text-[11px] font-bold ${tone ? "text-[#17122b]" : "text-ink-soft"}`}
              >
                {words.t(`safety.status.${status}`)}
              </Text>
            </View>
            <Text className="text-[11px] font-bold text-ink-soft">
              {t(alert.recurring ? "safety.everyTime" : "safety.once")}
            </Text>
            {fired > 0 && (
              <Text className="text-[11px] font-bold text-ink-soft">
                {t("safety.lastFired", { age: compactAge(i18n, fired) })}
              </Text>
            )}
          </View>
        </View>
        <IconButton
          look="bar"
          testID="alert-delete"
          label={t("safety.delete")}
          disabled={gone}
          icon={<Trash2 size={18} color={colors["ink-soft"]} />}
          onPress={() => setDeleting(true)}
        />
      </View>
      {(asksMe || said !== undefined) && (
        <DecisionPlace said={said}>
          <View className="flex-row justify-end gap-2">
            <Button
              testID="alert-decline"
              variant="secondary"
              loading={respond.isPending && respond.variables === false}
              disabled={respond.isPending}
              onPress={() => respond.mutate(false)}
            >
              {t("safety.decline")}
            </Button>
            <Button
              testID="alert-approve"
              variant="lime"
              loading={respond.isPending && respond.variables === true}
              disabled={respond.isPending}
              onPress={() => respond.mutate(true)}
            >
              {t("safety.approve")}
            </Button>
          </View>
        </DecisionPlace>
      )}
      <ConfirmDialog
        testID="alert-delete-confirm"
        open={deleting}
        onOpenChange={setDeleting}
        title={t("safety.deleteTitle")}
        description={sentence}
        confirmLabel={t("safety.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </View>
  );
}

/** みまもり: SOS and arrival alerts. */
export function SafetyPanel() {
  const { t } = useTranslation("map");
  const alerts = usePlaceAlerts();
  const about = alerts.data?.aboutMe ?? [];
  const aboutMe = useDecided(about, ({ id }) => id);
  const [creating, setCreating] = useState(false);
  return (
    <View testID="safety-panel" className="gap-4">
      <PanelSection title={t("sos.title")}>
        <SosPanel />
      </PanelSection>
      <PanelSection
        title={t("safety.mine")}
        action={
          <Button
            testID="alert-new"
            variant="lime"
            icon={<BellPlus size={16} color={INK_ON_BRIGHT} />}
            onPress={() => setCreating(true)}
          >
            {t("safety.new")}
          </Button>
        }
      >
        {notRead(alerts) ? (
          <NotRead compact query={alerts} namespace="map" loading={<PanelLoading />} />
        ) : alerts.data.mine.length > 0 ? (
          alerts.data.mine.map((alert) => <AlertRow key={alert.id} alert={alert} mine />)
        ) : (
          <EmptyState
            compact
            emoji="🔔"
            title={t("safety.emptyTitle")}
            body={t("safety.emptyBody")}
          />
        )}
      </PanelSection>
      {aboutMe.rows.length > 0 && (
        <PanelSection title={t("safety.aboutMe")}>
          {aboutMe.rows.map((alert) => (
            <AlertRow
              key={alert.id}
              alert={alert}
              mine={false}
              gone={!about.some(({ id }) => id === alert.id)}
              asked={aboutMe}
            />
          ))}
        </PanelSection>
      )}
      <AlertSheet visible={creating} onClose={() => setCreating(false)} />
    </View>
  );
}
