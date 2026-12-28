import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type common, geo, type MessageInitShape, maxItems } from "@tokuly/api";
import { AFTER } from "@tokuly/core/actions";
import { historyKeys } from "@tokuly/core/history";
import { mapKeys } from "@tokuly/core/map";
import {
  checkInWhere,
  type FoundPlace,
  nearbyPlaces,
  placeEmoji,
  placeKeys,
} from "@tokuly/core/places";
import { PLACES_ANSWERS } from "@tokuly/core/places/answers";
import {
  CHECK_IN_FIELD_OF_REASON,
  CHECK_IN_MESSAGE_MAX,
  checkInMessageRule,
} from "@tokuly/core/places/rules";
import { router, useNavigation } from "expo-router";
import { MapPinned } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { LoadFailed, Page, Spinner } from "#/components/page";
import { PeopleField } from "#/components/people-picker";
import { Field } from "#/components/text-field";
import { useNextStep } from "#/features/engagement/next-step";
import { GazetteerCredit } from "#/features/history/parts";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import type { NamedPoint } from "./check-in-path";
import { asAccount, isRecent, NS, placeClient, useDevicePosition, usePlace } from "./data";
import { PlaceBubble } from "./parts";
import { PickPlaceSheet } from "./place-finder";

const MAX_TAGGED = maxItems(geo.CheckInRequestSchema, "withUserIds") ?? 20;

/**
 * `/places/<id>/check-in` and `/places/check-in`: "I'm here", at a place,
 * or — without one — where the phone is, with the places around it to pick
 * from, or one that is looked for. `point` is a spot of the map. A few words and the friends who are along are optional. It reaches
 * all friends, whatever ghost mode says.
 */
export function CheckInScreen({ placeId, point }: { placeId?: string; point?: NamedPoint }) {
  const { t } = useTranslation(NS);
  const query = usePlace(placeId ?? "");
  if (point)
    return (
      <CheckInForm point={point}>
        <Text testID="check-in-point" className="text-xl font-black text-ink">
          📍 {point.name}
        </Text>
        <Text className="text-sm text-ink-soft">{t("checkIn.lead")}</Text>
      </CheckInForm>
    );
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

/** The place chosen: one around, or one that was looked for; null is where the phone is. */
type Chosen = (Pick<FoundPlace, "placeId"> & Partial<Pick<FoundPlace, "location">>) | null;

function CheckInForm({
  place,
  point,
  children,
}: {
  place?: geo.Place;
  point?: NamedPoint;
  children?: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const next = useNextStep(AFTER.checkedIn);
  const navigation = useNavigation();
  const fixed = Boolean(place ?? point);
  const here = useHere(!fixed);

  const whereOf = (chosen: Chosen) =>
    checkInWhere(
      place?.id ?? chosen?.placeId,
      (point && { lat: point.lat, lng: point.lng }) ?? chosen?.location ?? here.position,
    );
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
      say(
        PLACES_ANSWERS,
        "checkIn.done",
        {},
        {
          ...next(
            at ? { place: at } : center ? { point: { lat: center.lat, lng: center.lng } } : {},
          ),
        },
      );
    },
  });
  const form = useAppForm({
    defaultValues: {
      message: "",
      tagged: [] as common.UserSummary[],
      place: null as Chosen,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await checkIn.mutateAsync({
          where: whereOf(value.place),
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
  const { tagged, place: picked } = useStore(form.store, (state) => state.values);
  const ready = Boolean(whereOf(picked));

  return (
    <Page testID="check-in">
      {children}
      {!fixed && (
        <HerePicker
          here={here}
          picked={picked}
          onPick={(chosen) => form.setFieldValue("place", chosen)}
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
      <PeopleField
        testID="check-in-friend"
        label={t("checkIn.with")}
        title={t("checkIn.with")}
        limit={MAX_TAGGED}
        picked={tagged}
        onChange={(users) => form.setFieldValue("tagged", users)}
      />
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
    </Page>
  );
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
  picked: Chosen;
  onPick(chosen: Chosen): void;
}) {
  const { t } = useTranslation(NS);
  const [finding, setFinding] = useState(false);
  /** Looked for and chosen: it stands among the choices until another one is looked for. */
  const [found, setFound] = useState<FoundPlace>();
  const find = {
    onFind: () => setFinding(true),
    finder: (
      <PickPlaceSheet
        visible={finding}
        onClose={() => setFinding(false)}
        onPick={(place) => {
          setFound(place);
          onPick(place);
        }}
      />
    ),
  };
  if (here.pending && !found)
    return (
      <Where {...find}>
        <Spinner />
      </Where>
    );
  if (!here.position && !found)
    return (
      <Where {...find}>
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
  const choices: { key: string; chosen: Chosen; emoji: string; label: string }[] = [
    ...(found ? [{ key: "found", chosen: found, emoji: found.emoji, label: found.name }] : []),
    ...(here.position
      ? [
          {
            key: "here",
            chosen: null,
            emoji: "📍",
            label: here.areaName
              ? t("checkIn.hereNamed", { name: here.areaName })
              : t("checkIn.here"),
          },
        ]
      : []),
    ...here.nearby
      .filter(({ id }) => id !== found?.placeId)
      .map((place) => ({
        key: place.id,
        chosen: { placeId: place.id },
        emoji: placeEmoji(place),
        label: place.name,
      })),
  ];
  return (
    <Where {...find}>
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
            key={choice.key}
            testID={`check-in-where-${choice.key}`}
            selected={
              choice.key === "found" ? picked === found : picked?.placeId === choice.chosen?.placeId
            }
            emoji={choice.emoji}
            label={choice.label}
            onPress={() => onPick(choice.chosen)}
          />
        ))}
      </ScrollView>
      {here.areaName ? <GazetteerCredit /> : null}
    </Where>
  );
}

/** Where the check-in goes: as tall while the phone is asked as when it answered, or did not. */
function Where({
  children,
  onFind,
  finder,
}: {
  children: ReactNode;
  onFind(): void;
  finder: ReactNode;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <Field label={t("checkIn.where")}>
      <View testID="check-in-where" className="min-h-[76px] gap-1.5">
        {children}
      </View>
      <View className="items-start">
        <Button
          testID="check-in-find"
          size="sm"
          variant="secondary"
          icon={<MapPinned size={16} color={colors.ink} />}
          onPress={onFind}
        >
          {t("pick.other")}
        </Button>
      </View>
      {finder}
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
