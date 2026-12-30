import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { school } from "@tokuly/api";
import {
  audienceKey,
  otherRooms,
  phaseKey,
  roomTimerSeconds,
  schoolQueries,
  timerText,
} from "@tokuly/core/school";
import { Globe, Lock, Users } from "lucide-react";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Block } from "#/components/ui/block";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { Held } from "#/components/ui/held";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Nothing } from "#/features/create/nothing";
import { startTogether } from "#/features/create/start";
import { cn } from "#/lib/cn";
import { useNow } from "#/lib/use-now";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { roomClient } from "./api";
import { RowsSkeleton, SchoolPage } from "./parts";
import { syncClock, timerAt } from "./timer";

type RoomTab = "friends" | "public";

/** もくもく部屋: the room the caller is in, the rooms of friends and invitations, the public ones; opening a new one. */
export function RoomsScreen() {
  const { t } = useTranslation("school");
  const [tab, setTab] = useVisitState<RoomTab>("class rooms", "friends");
  const scope = tab === "friends" ? school.RoomScope.FRIENDS : school.RoomScope.PUBLIC;
  const mine = useQuery(schoolQueries.rooms(roomClient, school.RoomScope.MINE, syncClock));
  const rooms = useQuery(schoolQueries.rooms(roomClient, scope, syncClock));
  const others = otherRooms(rooms.data, mine.data);

  return (
    <SchoolPage
      section="rooms"
      actions={
        <NewButton onClick={() => startTogether({ kind: "study" })}>{t("rooms.create")}</NewButton>
      }
    >
      <p className="mb-4 rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("rooms.lead")}
      </p>
      {mine.isLoading && <Held />}
      {(mine.data ?? []).length > 0 && (
        <Block className="mt-6 first:mt-0" title={t("rooms.mine")}>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {(mine.data ?? []).map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </ul>
        </Block>
      )}
      <Block
        className="mt-6 first:mt-0"
        title={t("rooms.open_")}
        action={
          <ChoiceChips
            label={t("common:choose.show")}
            value={tab}
            onChange={(next: RoomTab) => setTab(next)}
            options={[
              { value: "friends", label: t("rooms.tabs.friends") },
              { value: "public", label: t("rooms.tabs.public") },
            ]}
          />
        }
      >
        {notRead(rooms) || notRead(mine) ? (
          <NotRead
            query={[rooms, mine]}
            namespace="school"
            loading={<RowsSkeleton rows={2} className="h-28" />}
          />
        ) : others.length === 0 ? (
          <Nothing
            of={tab === "friends" ? "studyRooms" : "studyRoomsPublic"}
            runs={{ studyRoom: () => startTogether({ kind: "study" }) }}
          />
        ) : (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {others.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </ul>
        )}
      </Block>
    </SchoolPage>
  );
}

/** A room in a list: its title and host, who is inside, and where its timer stands. */
function RoomCard({ room }: { room: school.StudyRoom }) {
  const { t } = useTranslation("school");
  const now = useNow(1000);
  const view = timerAt(room.timer, now);
  const audience = audienceKey(room.audience);
  const AudienceIcon = audience === "public" ? Globe : audience === "invited" ? Lock : Users;
  return (
    <li>
      <Link
        to="/school/rooms/$roomId"
        params={{ roomId: room.id }}
        className="pressable sticker flex flex-col gap-3 rounded-card bg-surface p-4"
      >
        <span className="flex items-start gap-3">
          <span className="min-w-0 flex-1">
            <span className="block truncate text-lg font-black">{room.title}</span>
            <span className="flex items-center gap-1.5 text-sm font-bold text-ink-soft">
              <Avatar user={room.host} size="xs" />
              <span className="truncate">
                <UserName user={room.host} link={false} />
              </span>
              <AudienceIcon
                className="size-3.5 shrink-0"
                aria-label={t(`audience:who.${audience}.label`)}
              />
            </span>
          </span>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-black tabular-nums",
              view.state === school.TimerState.RUNNING
                ? "bg-brand text-on-brand"
                : "bg-surface-3 text-ink-soft",
            )}
          >
            {t(`timer.phase.${phaseKey(view)}`)}
            {view.state !== school.TimerState.IDLE && ` ${timerText(roomTimerSeconds(view))}`}
          </span>
        </span>
        <span className="flex items-center gap-2">
          <span className="flex -space-x-2">
            {room.members.slice(0, 6).map((member) => (
              <Avatar key={member.user?.id} user={member.user} size="sm" />
            ))}
          </span>
          <span className="text-sm font-bold text-ink-soft">
            {t("rooms.memberCount", { count: room.memberCount, cap: room.memberCap })}
          </span>
          <span className="ml-auto flex gap-1.5">
            {room.invited && !room.joined && (
              <span className="rounded-full bg-sun px-2 py-0.5 text-xs font-black text-[#17122b]">
                {t("rooms.invitedBadge")}
              </span>
            )}
            {room.joined && (
              <span className="rounded-full bg-lime px-2 py-0.5 text-xs font-black text-[#17122b]">
                {t("rooms.joinedBadge")}
              </span>
            )}
          </span>
        </span>
      </Link>
    </li>
  );
}
