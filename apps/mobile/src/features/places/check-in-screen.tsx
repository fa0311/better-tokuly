import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, geo, type MessageInitShape, maxItems } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { historyKeys } from "@tokuly/core/history";
import { mapKeys } from "@tokuly/core/map";
import { checkInWhere, nearbyPlaces, placeKeys } from "@tokuly/core/places";
import {
  CHECK_IN_FIELD_OF_REASON,
  CHECK_IN_MESSAGE_MAX,
  checkInMessageRule,
} from "@tokuly/core/places/rules";
import { router, useNavigation } from "expo-router";
import { UserPlus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { UserFace, UserName } from "#/components/identity";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { useNextStep } from "#/features/engagement/next-step";
import { FriendPicker } from "#/features/friends/friend-picker";
import { GazetteerCredit } from "#/features/history/parts";
import { useTheme } from "#/lib/theme";
import { asAccount, isRecent, NS, placeClient, useDevicePosition, usePlace } from "./data";
import { PlaceBubble } from "./parts";

const MAX_TAGGED = maxItems(geo.CheckInRequestSchema, "withUserIds") ?? 20;

/**
 * `/places/<id>/check-in` and `/places/check-in`: "I'm here", at a place,
 * or — without one — where the phone is, with the places around it to pick
 * from. A few words and the friends who are along are optional. It reaches
 * all friends, whatever ghost mode says.
 */
export function CheckInScreen({ placeId }: { placeId?: string }) {
  const { t } = useTranslation(NS);
  const query = usePlace(placeId ?? "");
  if (!placeId) return <CheckInForm />;
  if (query.isPending) return <Spinner />;
  const place = query.data?.place;
  if (!place) {
    return (
      <Page testID="check-in">
        <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />
      </Page>
    );
  }
  return (
    <CheckInForm place={place}>
      <PlaceBubble place={place} size="lg" />
      <Text className="text-xl font-black text-ink">{place.name}</Text>
      <Text className="text-sm text-ink-soft">{t("checkIn.lead")}</Text>
    </CheckInForm>
  );
}

function CheckInForm({ place, children }: { place?: geo.Place; children?: ReactNode }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.checkedIn);
  const [picking, setPicking] = useState(false);
  const navigation = useNavigation();
  const here = useHere(!place);

  const checkIn = useMutation({
    mutationFn: (request: MessageInitShape<typeof geo.CheckInRequestSchema>) =>
      asAccount(() => placeClient().checkIn(request)),
    onSuccess: (answer) => {
      if (!answer) return;
      void queryClient.invalidateQueries({ queryKey: placeKeys.all });
      void queryClient.invalidateQueries({ queryKey: historyKeys.all });
      void queryClient.invalidateQueries({ queryKey: mapKeys.happenings });
      void queryClient.invalidateQueries({ queryKey: mapKeys.happeningDays });
      const { place: at, center } = answer.visit ?? {};
      toast.success(
        t("checkIn.done"),
        next(at ? { place: at } : center ? { point: { lat: center.lat, lng: center.lng } } : {}),
      );
    },
  });
  const form = useAppForm({
    defaultValues: {
      message: "",
      tagged: [] as common.UserSummary[],
      placeId: null as string | null,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await checkIn.mutateAsync({
          where: checkInWhere(place?.id ?? value.placeId, here.position),
          message: value.message.trim(),
          withUserIds: value.tagged.map((user) => user.id),
        });
        // Closing is this screen's own: once the person left it, the answer moves nothing.
        if (answer && navigation.isFocused()) router.back();
      } catch (error) {
        showRefusal(formApi, error, CHECK_IN_FIELD_OF_REASON, NS);
      }
    },
  });
  const { tagged, placeId: picked } = useStore(form.store, (state) => state.values);
  const ready = Boolean(checkInWhere(place?.id ?? picked, here.position));

  return (
    <Page testID="check-in">
      {children}
      {!place && (
        <HerePicker
          here={here}
          picked={picked}
          onPick={(id) => form.setFieldValue("placeId", id)}
        />
      )}
      <form.AppField name="message" validators={{ onChange: checkInMessageRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="check-in-message"
            label={t("checkIn.message")}
            placeholder={t("checkIn.messagePlaceholder")}
            maxLength={CHECK_IN_MESSAGE_MAX}
          />
        )}
      </form.AppField>
      <Field label={t("checkIn.with")}>
        <View className="flex-row flex-wrap items-center gap-2">
          {tagged.map((user) => (
            <View
              key={user.id}
              className="flex-row items-center gap-1.5 rounded-full bg-brand-soft py-1 pr-3 pl-1"
            >
              <UserFace link={false} user={user} size="xs" />
              <View className="max-w-28">
                <UserName link={false} user={user} size="sm" className="font-bold text-ink" />
              </View>
            </View>
          ))}
          <Button
            testID="check-in-with"
            size="sm"
            variant="secondary"
            onPress={() => setPicking(true)}
            icon={<TagIcon />}
          >
            {t("checkIn.with")}
          </Button>
        </View>
      </Field>
      <Text className="text-xs text-ink-faint">{t("checkIn.audience")}</Text>
      <form.AppForm>
        <form.SubmitButton
          testID="check-in-submit"
          variant="lime"
          block
          size="lg"
          // Every check-in is a visit of its own and is told to friends: one per opening.
          disabled={!ready || checkIn.isSuccess}
        >
          {t("checkIn.submit")}
        </form.SubmitButton>
      </form.AppForm>
      <FriendPicker
        testID="check-in-friend"
        visible={picking}
        title={t("checkIn.with")}
        initial={tagged}
        confirmLabel={t("common:actions.done")}
        onConfirm={(chosen) => {
          form.setFieldValue("tagged", chosen.slice(0, MAX_TAGGED));
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </Page>
  );
}

function TagIcon() {
  const { colors } = useTheme();
  return <UserPlus size={16} color={colors.ink} />;
}

/** Where the phone is, what the spot is called, and the places around it. */
function useHere(enabled: boolean) {
  const { i18n } = useTranslation(NS);
  // Asked again every minute: "here" is where the phone is now, not where it was.
  const position = useDevicePosition(enabled, 60_000);
  const at = isRecent(position.data) ? (position.data ?? null) : null;
  const area = useQuery({
    queryKey: at ? placeKeys.reverse(at, i18n.language) : ["geo", "reverse", "none"],
    queryFn: () => placeClient().reverseGeocode({ position: at!, language: i18n.language }),
    enabled: enabled && Boolean(at),
    staleTime: 10 * 60_000,
    retry: false,
  });
  const around = useQuery({
    queryKey: placeKeys.search("", at),
    queryFn: () => placeClient().searchPlaces({ query: "", near: at!, limit: 10 }),
    enabled: enabled && Boolean(at),
    staleTime: 60_000,
    retry: false,
  });
  return {
    pending: position.isPending,
    refreshing: position.isFetching,
    retry: () => void position.refetch(),
    position: at,
    areaName: area.data?.result?.name ?? "",
    nearby: at ? nearbyPlaces(around.data?.results ?? [], at) : [],
  };
}

/** The spot itself, or one of the places around it. */
function HerePicker({
  here,
  picked,
  onPick,
}: {
  here: ReturnType<typeof useHere>;
  picked: string | null;
  onPick(placeId: string | null): void;
}) {
  const { t } = useTranslation(NS);
  if (here.pending)
    return (
      <Where>
        <Spinner />
      </Where>
    );
  if (!here.position)
    return (
      <Where>
        <View className="flex-row items-center gap-3 rounded-2xl bg-danger/10 px-4 py-2">
          <Text accessibilityRole="alert" className="min-w-0 flex-1 text-sm font-bold text-danger">
            {t("mobile:places.noRecentPosition")}
          </Text>
          <Button
            testID="check-in-retry-position"
            size="sm"
            variant="secondary"
            loading={here.refreshing}
            onPress={here.retry}
          >
            {t("common:actions.retry")}
          </Button>
        </View>
      </Where>
    );
  const choices = [
    {
      id: null,
      emoji: "📍",
      label: here.areaName ? t("checkIn.hereNamed", { name: here.areaName }) : t("checkIn.here"),
    },
    ...here.nearby.map((place) => ({
      id: place.id,
      emoji: place.emoji || "📍",
      label: place.name,
    })),
  ];
  return (
    <Where>
      {/* One line, as on the web: what is under it stays where it is as the places arrive. */}
      <ScrollView
        testID="check-in-places"
        horizontal
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        accessibilityRole="radiogroup"
        contentContainerClassName="gap-2"
      >
        {choices.map((choice) => (
          <Choice
            key={choice.id ?? "here"}
            testID={`check-in-where-${choice.id ?? "here"}`}
            selected={picked === choice.id}
            emoji={choice.emoji}
            label={choice.label}
            onPress={() => onPick(choice.id)}
          />
        ))}
      </ScrollView>
      {here.areaName ? <GazetteerCredit /> : null}
    </Where>
  );
}

/** Where the check-in goes: as tall while the phone is asked as when it answered, or did not. */
function Where({ children }: { children: ReactNode }) {
  const { t } = useTranslation(NS);
  return (
    <Field label={t("checkIn.where")}>
      <View testID="check-in-where" className="min-h-[76px] gap-1.5">
        {children}
      </View>
    </Field>
  );
}

function Choice({
  testID,
  selected,
  emoji,
  label,
  onPress,
}: {
  testID: string;
  selected: boolean;
  emoji: string;
  label: string;
  onPress(): void;
}) {
  return (
    <Pressable
      testID={testID}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      className={`h-11 max-w-[280px] flex-row items-center gap-2 rounded-full border-2 px-4 ${selected ? "border-ink bg-brand-soft" : "border-transparent bg-surface-2"}`}
    >
      <Text>{emoji}</Text>
      <Text numberOfLines={1} className="shrink text-sm font-bold text-ink">
        {label}
      </Text>
    </Pressable>
  );
}
