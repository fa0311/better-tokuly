import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type geo, toMillis } from "@tokuly/api";
import { compactAge } from "@tokuly/core/format";
import {
  type AlertSpot,
  alertPlaceName,
  alertPlacesQuery,
  alertRow,
  alertSpots,
  alertsChanged,
  createAlert,
  GHOST_SEARCH_FROM,
  isLabelled,
} from "@tokuly/core/map";
import { BellPlus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { ConfirmDialog } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { UserFace, useNameOf } from "#/components/identity";
import { Sheet } from "#/components/sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import {
  placeClient,
  safetyClient,
  useFriendName,
  useFriendsById,
  usePlaceAlerts,
  words,
} from "./data";
import { useLocations } from "./locations-store";
import { PanelEmpty, PanelLoading, PanelSection } from "./panel-parts";
import { SosPanel } from "./sos";

/**
 * "Tell me when A arrives at / leaves B", as the web's `CreateAlertDialog`. With `subject` the
 * friend is fixed (opened from their card); otherwise one is picked first.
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
  const [picked, setPicked] = useState<{ id: string; name: string } | null>(null);
  const subject = fixed ?? picked;
  return subject ? (
    <NewAlert
      subject={subject}
      onChange={fixed ? undefined : () => setPicked(null)}
      onDone={onDone}
    />
  ) : (
    <WhoseAlert onPick={setPicked} />
  );
}

function WhoseAlert({ onPick }: { onPick(friend: { id: string; name: string }): void }) {
  const friendName = useFriendName();
  const { t } = useTranslation("map");
  const friends = Object.values(useFriendsById());
  const [search, setSearch] = useState("");
  const needle = search.trim().toLowerCase();
  const found = friends
    .flatMap((friend) =>
      friend.user ? [{ id: friend.user.id, user: friend.user, name: friendName(friend) }] : [],
    )
    .filter(({ name, user }) =>
      [name, user.handle].some((word) => word.toLowerCase().includes(needle)),
    )
    .sort((a, b) => a.name.localeCompare(b.name));
  return (
    <View className="gap-3 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {t("safety.createTitle")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("safety.createLead")}</Text>
      </View>
      {friends.length >= GHOST_SEARCH_FROM && (
        <TextField
          testID="alert-friend-search"
          label={t("safety.who")}
          placeholder={t("list.search")}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          passing
        />
      )}
      <ScrollView className="h-64" keyboardShouldPersistTaps="handled">
        {found.length === 0 && (
          <Text className="py-6 text-center text-sm text-ink-soft">
            {t(friends.length ? "list.noMatch" : "ghost.noFriends")}
          </Text>
        )}
        {found.map(({ id, user, name }) => (
          <Pressable
            key={id}
            testID={`alert-friend-${user.handle}`}
            accessibilityRole="button"
            onPress={() => onPick({ id, name })}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl px-2 active:bg-surface-2"
          >
            <UserFace link={false} user={user} size="sm" />
            <Text numberOfLines={1} className="min-w-0 flex-1 font-bold text-ink">
              {name}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function NewAlert({
  subject,
  onChange,
  onDone,
}: {
  subject: { id: string; name: string };
  /** Back to whom it is about. */
  onChange?(): void;
  onDone(): void;
}) {
  const { t } = useTranslation("map");
  const queryClient = useQueryClient();
  const own = useLocations((state) => state.own);
  const theirs = useLocations((state) => state.friends[subject.id]);
  const [spot, setSpot] = useState<AlertSpot>("home");
  const [trigger, setTrigger] = useState<"arrive" | "leave">("arrive");
  const [recurring, setRecurring] = useState(false);
  const places = useQuery(alertPlacesQuery(placeClient));
  const create = useMutation({
    mutationFn: () =>
      createAlert(queryClient, safetyClient, {
        theirs,
        own,
        subjectId: subject.id,
        spot,
        trigger,
        recurring,
        names: { thisSpot: t("safety.thisSpot"), mySpot: t("safety.mySpotName") },
      }),
    onSuccess: ({ pending }) => {
      toast.success(t(pending ? "safety.createdPending" : "safety.created"));
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  return (
    <ScrollView className="shrink" contentContainerClassName="gap-4 px-3 pt-1 pb-2">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-black text-ink">
          {t("safety.createTitle")}
        </Text>
        <Text className="text-sm font-bold text-ink">{subject.name}</Text>
        <Text className="text-sm text-ink-soft">{t("safety.createLead")}</Text>
      </View>
      {/* The hint keeps its line: the choice of another place moves nothing below. */}
      <Field label={t("safety.whereLabel")} hint={isLabelled(spot) ? t("safety.labelHint") : " "}>
        <ChoiceChips<AlertSpot>
          testID="alert-spot"
          label={t("safety.whereLabel")}
          value={spot}
          onChange={setSpot}
          options={alertSpots({ theirs, own }, places.data, Date.now()).map(
            ({ value, key, name }) => ({ value, label: key ? words.t(key) : (name ?? "") }),
          )}
        />
      </Field>
      <Field label={t("safety.when")}>
        <ChoiceChips<"arrive" | "leave">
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
      <SwitchRow
        testID="alert-recurring"
        label={t("safety.recurring")}
        hint={t("safety.recurringHint")}
        value={recurring}
        onChange={setRecurring}
      />
      <Button
        testID="alert-create"
        size="lg"
        block
        loading={create.isPending}
        onPress={() => create.mutate()}
      >
        {t("safety.create")}
      </Button>
      {onChange && (
        <Button testID="alert-change" variant="ghost" block onPress={onChange}>
          {t("safety.pickFriend")}
        </Button>
      )}
    </ScrollView>
  );
}

function AlertRow({ alert, mine }: { alert: geo.PlaceAlert; mine: boolean }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [deleting, setDeleting] = useState(false);
  const respond = useMutation({
    mutationFn: (approve: boolean) =>
      safetyClient().respondPlaceAlert({ alertId: alert.id, approve }),
    onSuccess: (_, approve) => {
      alertsChanged(queryClient);
      toast.success(t(approve ? "safety.approved" : "safety.declined"));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "map" })),
  });
  const remove = useMutation({
    mutationFn: () => safetyClient().deletePlaceAlert({ alertId: alert.id }),
    onSuccess: () => {
      alertsChanged(queryClient);
      setDeleting(false);
      toast.success(t("safety.deleted"));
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
            <View className={`rounded-full px-2 py-0.5 ${tone ?? "bg-surface-3"}`}>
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
          icon={<Trash2 size={18} color={colors["ink-soft"]} />}
          onPress={() => setDeleting(true)}
        />
      </View>
      {asksMe && (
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
      )}
      <ConfirmDialog
        testID="alert-delete-confirm"
        open={deleting}
        onOpenChange={setDeleting}
        title={t("safety.deleteTitle")}
        description={sentence}
        confirmLabel={t("safety.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </View>
  );
}

/** みまもり: SOS and arrival alerts. */
export function SafetyPanel() {
  const { t } = useTranslation("map");
  const alerts = usePlaceAlerts();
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
        {alerts.isPending ? (
          <PanelLoading />
        ) : alerts.data?.mine.length ? (
          alerts.data.mine.map((alert) => <AlertRow key={alert.id} alert={alert} mine />)
        ) : (
          <PanelEmpty emoji="🔔" title={t("safety.emptyTitle")} body={t("safety.emptyBody")} />
        )}
      </PanelSection>
      {Boolean(alerts.data?.aboutMe.length) && (
        <PanelSection title={t("safety.aboutMe")}>
          {alerts.data?.aboutMe.map((alert) => (
            <AlertRow key={alert.id} alert={alert} mine={false} />
          ))}
        </PanelSection>
      )}
      <AlertSheet visible={creating} onClose={() => setCreating(false)} />
    </View>
  );
}
