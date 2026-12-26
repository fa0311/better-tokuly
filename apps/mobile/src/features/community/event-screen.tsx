import { common, community } from "@tokuly/api";
import { AFTER, type Slot } from "@tokuly/core/actions";
import { eventPhase, isMember, placesLeft } from "@tokuly/core/community";
import { CalendarClock, MapPin, Video } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { UserFace, UserName, UserRow } from "#/components/identity";
import { PlaceLink } from "#/components/named-links";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { CommentThread } from "#/features/comments";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { PlaceMap } from "#/features/map/place-map";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { itemsOf, NS, useAttendees, useCommunity, useEvent } from "./data";
import { eventOffers, eventSubject, useEventRuns, useRsvp } from "./event-actions";
import { MyAnswerChip, useEventTime } from "./event-parts";
import { useJoin } from "./membership";
import { useCommunitySubject } from "./subject";

const A = community.AttendanceStatus;

/**
 * `/g/<handle>/e/<id>`: an event — when, where, what, who organises it and
 * how full it is — the member's answer (going, interested, not going; a
 * full event puts "going" on the waitlist), and who answered. Editing,
 * cancelling and check-in stay on the web.
 */
export function EventScreen({
  handle,
  eventId,
  atComments,
}: {
  handle: string;
  eventId: string;
  /** Opens at the comments. */
  atComments?: boolean;
}) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const c = useCommunity(handle).data;
  useCommunitySubject(c);
  const query = useEvent(eventId);
  const event = query.data;
  const when = useEventTime();
  const scroll = useRef<ScrollViewInstance>(null);
  const commentsAt = useRef(0);
  const arrived = useRef(false);
  const toComments = () => scroll.current?.scrollTo({ y: commentsAt.current, animated: true });
  if (notRead(query)) return <NotRead query={query} />;
  if (!event || (c && event.communityId !== c.id))
    return <EmptyState emoji="🫥" title={t("event.gone")} />;
  const phase = eventPhase(event, Date.now());
  const left = placesLeft(event);
  const chip = (fill: string, label: string, light = false) => (
    <Text
      className={`overflow-hidden rounded-full px-2 py-0.5 text-[11px] font-black ${fill} ${light ? "text-white" : ""}`}
      style={light ? undefined : { color: INK_ON_BRIGHT }}
    >
      {label}
    </Text>
  );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView
        ref={scroll}
        testID="community-event"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={
          <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />
        }
      >
        <Card className="gap-3 p-4">
          <View className="flex-row flex-wrap gap-1.5">
            {event.cancelled && chip("bg-coral", t("event.cancelled"), true)}
            {!event.cancelled && phase === "running" && chip("bg-lime", t("event.running"))}
            {!event.cancelled && phase === "over" && chip("bg-surface-3", t("event.over"))}
            <MyAnswerChip event={event} />
          </View>
          <Text className={`text-2xl font-black text-ink ${event.cancelled ? "line-through" : ""}`}>
            {event.title}
          </Text>
          {event.cancelled && event.cancelReason ? (
            <Text
              className="rounded-2xl bg-sun px-3 py-2 text-sm font-bold"
              style={{ color: INK_ON_BRIGHT }}
            >
              {t("event.cancelReason", { reason: event.cancelReason })}
            </Text>
          ) : null}
          <View className="flex-row gap-3">
            <CalendarClock size={20} color={colors["ink-soft"]} />
            <Text className="flex-1 font-bold text-ink" accessibilityLabel={t("event.when")}>
              {when(event)}
            </Text>
          </View>
          <View className="flex-row gap-3">
            {event.online ? (
              <Video size={20} color={colors["ink-soft"]} />
            ) : (
              <MapPin size={20} color={colors["ink-soft"]} />
            )}
            <View className="flex-1" accessibilityLabel={t("event.where")}>
              {event.online ? (
                <>
                  <Text className="font-bold text-ink">{t("event.online")}</Text>
                  <Text className="text-sm text-ink-soft">
                    {event.onlineUrl || t("event.onlineUrlHint")}
                  </Text>
                </>
              ) : (
                <>
                  <PlaceLink
                    testID="event-place"
                    placeId={event.place?.placeId}
                    location={event.place?.location}
                    name={event.place?.name}
                    className="font-bold text-ink"
                  />
                  {event.place?.address ? (
                    <Text className="text-sm text-ink-soft">{event.place.address}</Text>
                  ) : null}
                  {event.place?.location ? <PlaceMap location={event.place.location} /> : null}
                </>
              )}
            </View>
          </View>
          {event.description ? (
            <Text className="text-base text-ink">{event.description}</Text>
          ) : null}
          <TextLinkCard text={event.description} preview={event.linkPreview} />
          {event.organizer && (
            <View testID="event-organizer" className="flex-row items-center gap-2">
              <UserFace user={event.organizer} size="sm" />
              <Text className="text-sm text-ink-soft">{t("event.organizer")}</Text>
              <UserName user={event.organizer} size="sm" className="font-bold text-ink" />
            </View>
          )}
          <View className="flex-row flex-wrap gap-1.5">
            {chip(
              "bg-surface-2",
              event.capacity > 0
                ? t("event.goingOf", { count: event.goingCount, capacity: event.capacity })
                : t("event.going", { count: event.goingCount }),
            )}
            {left === 0 && chip("bg-sun", t("event.full"))}
            {event.waitlistCount > 0 &&
              chip("bg-surface-2", t("event.waitlist", { count: event.waitlistCount }))}
            {event.interestedCount > 0 &&
              chip("bg-surface-2", t("event.interested", { count: event.interestedCount }))}
          </View>
          {c && <RsvpBar event={event} c={c} />}
        </Card>
        {c && <Actions event={event} c={c} comments={toComments} />}
        {c && isMember(c) && <Attendees event={event} />}
        <View
          className="px-4 pt-4"
          onLayout={({ nativeEvent }) => {
            commentsAt.current = nativeEvent.layout.y;
            // Opened at its comments (a card's 「コメント」): there once, not on every change of height.
            if (atComments && !arrived.current) toComments();
            arrived.current = true;
          }}
        >
          <CommentThread subject={{ type: common.SubjectType.COMMUNITY_EVENT, id: event.id }} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** What can be done with the event, under what it is. */
function Actions({
  event,
  c,
  comments,
}: {
  event: community.CalendarEvent;
  c: community.Community;
  comments(): void;
}) {
  const { t } = useTranslation(NS);
  const { runs, sheets } = useEventRuns(event, c, { comments });
  const next = useNextStep(AFTER.eventMade, runs);
  useJustMade(event.id, t("event.created"), () => next({ event: eventSubject(event, c) }));
  return (
    <>
      <ActionTiles offers={eventOffers(event, c, "page")} about={event.title} runs={runs} />
      {sheets}
    </>
  );
}

/**
 * The answer slot: going, interested, not going for a member, joining the community for whoever is
 * not one. An event that is off or over keeps its answers, refused, and says why.
 */
function RsvpBar({ event, c }: { event: community.CalendarEvent; c: community.Community }) {
  const { t } = useTranslation([NS, "errors"]);
  const rsvp = useRsvp(event);
  const [slot] = eventOffers(event, c, "page").own;
  if (!slot) return null;
  if (slot.id === "joinCommunity") return <JoinFirst c={c} slot={slot} />;
  return (
    <View className="gap-2" accessibilityLabel={t("event.answer")}>
      <View className="flex-row flex-wrap gap-2">
        {rsvp.options.map(({ key, active, label, choose }) => (
          <Button
            key={key}
            testID={`event-${key}`}
            size="sm"
            variant={active ? "lime" : "secondary"}
            disabled={rsvp.pending || Boolean(slot.dimmed)}
            onPress={choose}
          >
            {label}
          </Button>
        ))}
      </View>
      {slot.dimmed ? (
        <Text testID="event-refused" className="text-sm font-bold text-ink-soft">
          {t(slot.dimmed.key)}
        </Text>
      ) : (
        event.viewer?.status === A.WAITLISTED && (
          <Text className="text-sm text-ink-soft">
            {t("event.waitlistHint", { position: event.viewer.waitlistPosition })}
          </Text>
        )
      )}
    </View>
  );
}

/** Where a member answers, whoever is not one joins the community; a request on its way is its state. */
function JoinFirst({ c, slot }: { c: community.Community; slot: Slot }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const joining = useJoin(c);
  const Icon = ACTION_ICONS[slot.icon];
  return (
    <View className="gap-2">
      {c.viewer?.status === community.MembershipStatus.REQUESTED ? (
        <RelationButton
          testID="event-join-community"
          kind="join"
          state="requested"
          loading={joining.busy}
          onPress={joining.press}
        />
      ) : (
        <Button
          testID="event-join-community"
          icon={<Icon size={16} color={colors["on-brand"]} />}
          loading={joining.busy}
          onPress={joining.press}
        >
          {t(slot.label)}
        </Button>
      )}
      <Text className="text-sm text-ink-soft">{t("event.joinFirst")}</Text>
      {joining.sheet}
    </View>
  );
}

const LISTS = [
  { key: "going", status: A.GOING },
  { key: "waitlisted", status: A.WAITLISTED },
  { key: "interested", status: A.INTERESTED },
] as const;

/** Who answered, by answer (members see this; the community's members only). */
function Attendees({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [list, setList] = useState<(typeof LISTS)[number]["key"]>("going");
  const status = LISTS.find((each) => each.key === list)?.status ?? A.GOING;
  const attendees = useAttendees(event.id, status, true);
  const people = itemsOf(attendees.data);
  const counts = {
    going: event.goingCount,
    waitlisted: event.waitlistCount,
    interested: event.interestedCount,
  };
  return (
    <View className="gap-3">
      <Text className="px-1 text-lg font-black text-ink">{t("event.attendees")}</Text>
      <View className="flex-row flex-wrap gap-2">
        {LISTS.map(({ key }) => {
          const on = key === list;
          return (
            <Pressable
              key={key}
              testID={`attendees-${key}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              onPress={() => setList(key)}
              className={`h-9 justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface"}`}
              style={on ? sticker(colors, "sm") : undefined}
            >
              <Text className={`text-sm font-bold ${on ? "text-surface" : "text-ink"}`}>
                {`${t(`event.list.${key}`)} ${counts[key]}`}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <View
        testID="event-attendees"
        className="gap-1 rounded-card bg-surface p-2"
        style={sticker(colors, "sm")}
      >
        {notRead(attendees) ? (
          <NotRead query={attendees} compact />
        ) : people.length === 0 ? (
          <Text className="py-4 text-center text-sm font-bold text-ink-soft">
            {t("event.nobody")}
          </Text>
        ) : (
          people.map((attendee) => (
            <UserRow
              key={attendee.user?.id}
              testID={`attendee-${attendee.user?.handle}`}
              user={attendee.user}
              size="sm"
            />
          ))
        )}
      </View>
    </View>
  );
}
