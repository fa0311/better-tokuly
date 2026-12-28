import { useQueryClient } from "@tanstack/react-query";
import { common, community, toMillis } from "@tokuly/api";
import { AFTER, type Slot } from "@tokuly/core/actions";
import {
  checkInOpen,
  communityKeys,
  eventPhase,
  isMember,
  placesLeft,
} from "@tokuly/core/community";
import { COMMUNITY_ANSWERS } from "@tokuly/core/community/answers";
import { Image } from "expo-image";
import { Stack } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { CalendarClock, Check, MapPin, Video } from "lucide-react-native";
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
import { ChoiceChips } from "#/components/choice-chips";
import { UserFace, UserName, UserRow } from "#/components/identity";
import { LoadMore } from "#/components/load-more";
import { PlaceLink } from "#/components/named-links";
import { Gone, NotRead, notRead } from "#/components/page";
import { RelationButton } from "#/components/relation-button";
import { CommentThread } from "#/features/comments";
import { ACTION_ICONS } from "#/features/engagement/action-icons";
import { ActionTiles } from "#/features/engagement/action-tiles";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useJustMade, useNextStep } from "#/features/engagement/next-step";
import { ReactionBar } from "#/features/engagement/reactions";
import { PlaceMap } from "#/features/map/place-map";
import { BANNER_FRAME } from "#/features/settings/profile-image";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { itemsOf, NS, useAttendees, useCommunity, useEvent } from "./data";
import { eventOffers, eventSubject, useEventRuns, useRsvp } from "./event-actions";
import { CheckIn } from "./event-check-in";
import { EventMenu } from "./event-menu";
import { MyAnswerChip, useClockTime, useEventTime } from "./event-parts";
import { useStaffWrite } from "./manage/write";
import { useJoin } from "./membership";
import { useCommunitySubject } from "./subject";

const A = community.AttendanceStatus;

/**
 * `/g/<handle>/e/<id>`: an event — when, where, what, who organises it and
 * how full it is — the member's answer (going, interested, not going; a
 * full event puts "going" on the waitlist), check-in, and who answered.
 * Its menu (`EventMenu`) is in the header.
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
  if (!event || (c && event.communityId !== c.id)) return <Gone />;
  const phase = eventPhase(event, Date.now());
  const left = placesLeft(event);
  const cover = pictureUrl(event.cover, 640);
  const subject = { type: common.SubjectType.COMMUNITY_EVENT, id: event.id };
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
      <Stack.Screen
        options={{ headerRight: () => (c ? <EventMenu community={c} event={event} /> : null) }}
      />
      <ScrollView
        ref={scroll}
        testID="community-event"
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={
          <RefreshControl refreshing={query.isRefetching} onRefresh={() => void query.refetch()} />
        }
      >
        <Card className="gap-3 p-4">
          {cover && (
            <Image
              testID="event-cover"
              source={cover}
              contentFit="cover"
              accessible={false}
              style={{ width: "100%", aspectRatio: BANNER_FRAME.aspect, borderRadius: 16 }}
            />
          )}
          <View className="flex-row flex-wrap gap-1.5">
            {event.cancelled && chip("bg-coral", t("event.cancelled"), true)}
            {!event.cancelled && phase === "running" && chip("bg-lime", t("event.running"))}
            {!event.cancelled && phase === "over" && chip("bg-surface-3", t("event.over"))}
            <MyAnswerChip event={event} />
            {event.viewer?.checkedInAt && chip("bg-mint", `✓ ${t("checkIn.done")}`)}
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
                  {event.onlineUrl.startsWith("https://") ? (
                    <Pressable
                      testID="event-online-url"
                      accessibilityRole="link"
                      hitSlop={8}
                      onPress={() => void WebBrowser.openBrowserAsync(event.onlineUrl)}
                    >
                      <Text className="text-sm font-bold text-brand">{event.onlineUrl}</Text>
                    </Pressable>
                  ) : (
                    <Text className="text-sm text-ink-soft">{t("event.onlineUrlHint")}</Text>
                  )}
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
            {chip("bg-surface-2", t("event.going", { count: event.goingCount }))}
            {left !== undefined &&
              (left > 0
                ? chip("bg-surface-2", t("event.placesLeft", { count: left }))
                : chip("bg-sun", t("event.full")))}
            {event.waitlistCount > 0 &&
              chip("bg-surface-2", t("event.waitlist", { count: event.waitlistCount }))}
            {event.interestedCount > 0 &&
              chip("bg-surface-2", t("event.interested", { count: event.interestedCount }))}
            {event.attendedCount > 0 &&
              chip("bg-surface-2", t("event.attended", { count: event.attendedCount }))}
          </View>
          {c && <RsvpBar event={event} c={c} />}
          <View className="min-h-12">
            <ReactionBar subject={subject} testID="event" />
          </View>
        </Card>
        {c && <Actions event={event} c={c} comments={toComments} />}
        <CheckIn event={event} />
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
          <CommentThread subject={subject} />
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
  const { runs, sheets } = useEventRuns(event, c, { comments });
  const next = useNextStep(AFTER.eventMade, runs);
  useJustMade(
    event.id,
    (step) => say(COMMUNITY_ANSWERS, "event.created", {}, step),
    () => next({ event: eventSubject(event, c) }),
  );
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

/**
 * Who answered, by answer (the community's members only); the organiser and the staff also see who
 * checked in and can check someone in by hand.
 */
function Attendees({ event }: { event: community.CalendarEvent }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const [list, setList] = useState<(typeof LISTS)[number]["key"]>("going");
  const status = LISTS.find((each) => each.key === list)?.status ?? A.GOING;
  const attendees = useAttendees(event.id, status, true);
  const people = itemsOf(attendees.data);
  const clock = useClockTime();
  const queryClient = useQueryClient();
  const checkIn = useStaffWrite(
    `attend-${event.id}`,
    (account, userId: string) =>
      account.api
        .service(community.CommunityEventService)
        .checkInAttendee({ eventId: event.id, userId }),
    () => {
      void queryClient.invalidateQueries({ queryKey: communityKeys.attendeeLists(event.id) });
      void queryClient.invalidateQueries({ queryKey: communityKeys.event(event.id) });
      say(COMMUNITY_ANSWERS, "checkIn.byHandDone");
    },
  );
  const byHand = status === A.GOING && event.viewer?.canManage && checkInOpen(event, Date.now());
  const counts = {
    going: event.goingCount,
    waitlisted: event.waitlistCount,
    interested: event.interestedCount,
  };
  return (
    <View className="gap-3">
      <Text className="px-1 text-lg font-black text-ink">{t("event.attendees")}</Text>
      <ChoiceChips
        testID="attendees"
        label={t("event.attendees")}
        options={LISTS.map(({ key }) => ({
          value: key,
          label: `${t(`event.list.${key}`)} ${counts[key]}`,
        }))}
        value={list}
        onChange={setList}
      />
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
              detail={
                attendee.checkedInAt &&
                t("checkIn.at", { time: clock(toMillis(attendee.checkedInAt)) })
              }
            >
              {attendee.checkedInAt ? (
                <Check size={20} color={colors.success} accessibilityLabel={t("checkIn.done")} />
              ) : byHand ? (
                <Button
                  testID={`check-in-${attendee.user?.handle}`}
                  size="sm"
                  variant="secondary"
                  disabled={checkIn.isPending}
                  onPress={() => attendee.user && checkIn.write(attendee.user.id)}
                >
                  {t("checkIn.byHand")}
                </Button>
              ) : null}
            </UserRow>
          ))
        )}
        <LoadMore query={attendees} button testID="attendees-more" />
      </View>
    </View>
  );
}
