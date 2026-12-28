import { useStore } from "@tanstack/react-form";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { type common, school } from "@tokuly/api";
import {
  audienceKey,
  createRoomRequest,
  newRoomForm,
  otherRooms,
  phaseKey,
  refreshSchool,
  roomFormOf,
  roomTimerSeconds,
  schoolQueries,
  timerText,
  updateRoomRequest,
} from "@tokuly/core/school";
import {
  ROOM_CAP,
  ROOM_FIELD_OF_REASON,
  roomCapRule,
  roomTitleRule,
  SCHOOL_NAME_MAX,
} from "@tokuly/core/school/rules";
import { Globe, Lock, Plus, Users } from "lucide-react";
import { useState } from "react";
import { UserName } from "#/components/identity";
import { PeoplePicker } from "#/components/people-picker";
import { Avatar } from "#/components/ui/avatar";
import { Button } from "#/components/ui/button";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { Tabs } from "#/components/ui/tabs";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { roomClient } from "./api";
import { Block, RowsSkeleton, SchoolPage, Segmented, useNow } from "./parts";
import { setActiveSession } from "./session-store";
import { SubjectSelect } from "./subject-select";
import { syncClock, timerAt } from "./timer";

type RoomTab = "friends" | "public";

/** もくもく部屋: the room the caller is in, the rooms of friends and invitations, the public ones; opening a new one. */
export function RoomsScreen() {
  const { t } = useTranslation("school");
  const [tab, setTab] = useState<RoomTab>("friends");
  const [creating, setCreating] = useState(false);
  const scope = tab === "friends" ? school.RoomScope.FRIENDS : school.RoomScope.PUBLIC;
  const mine = useQuery(schoolQueries.rooms(roomClient, school.RoomScope.MINE, syncClock));
  const rooms = useQuery(schoolQueries.rooms(roomClient, scope, syncClock));
  const others = otherRooms(rooms.data, mine.data);

  return (
    <SchoolPage
      section="rooms"
      actions={
        <Button size="sm" icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
          {t("rooms.create")}
        </Button>
      }
    >
      <p className="mb-4 rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("rooms.lead")}
      </p>
      {mine.isLoading && <Held />}
      {(mine.data ?? []).length > 0 && (
        <Block title={t("rooms.mine")}>
          <ul className="flex flex-col gap-3">
            {(mine.data ?? []).map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </ul>
        </Block>
      )}
      <Block
        title={t("rooms.open_")}
        action={
          <Tabs
            value={tab}
            onChange={(next: RoomTab) => setTab(next)}
            items={[
              { value: "friends", label: t("rooms.tabs.friends") },
              { value: "public", label: t("rooms.tabs.public") },
            ]}
          />
        }
      >
        {rooms.isPending || mine.isLoading ? (
          <RowsSkeleton rows={2} className="h-28" />
        ) : others.length === 0 ? (
          <Nothing
            of={tab === "friends" ? "studyRooms" : "studyRoomsPublic"}
            runs={{ studyRoom: () => setCreating(true) }}
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {others.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </ul>
        )}
      </Block>
      {creating && <RoomDialog onClose={() => setCreating(false)} />}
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
                aria-label={t(`rooms.audience.${audience}`)}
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

/** Opens a room, or changes one (`room`, its host): title, who may enter, the kind of timer, how many fit. */
export function RoomDialog({ room, onClose }: { room?: school.StudyRoom; onClose(): void }) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: {
      ...(room ? roomFormOf(room) : newRoomForm()),
      subjectId: "",
      invitees: [] as common.UserSummary[],
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        if (room) {
          await roomClient().updateStudyRoom(updateRoomRequest(room, value));
          refreshSchool(queryClient, "rooms");
          onClose();
          return;
        }
        const response = await roomClient().createStudyRoom(
          createRoomRequest(
            value,
            value.subjectId,
            value.invitees.map((user) => user.id),
          ),
        );
        setActiveSession(response.session, response.heartbeatIntervalSeconds);
        refreshSchool(queryClient, "rooms", "study");
        onClose();
        if (response.room)
          void navigate({ to: "/school/rooms/$roomId", params: { roomId: response.room.id } });
      } catch (error) {
        showRefusal(formApi, error, ROOM_FIELD_OF_REASON, "school");
      }
    },
  });
  const { audience, mode } = useStore(form.store, (state) => state.values);
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={room ? t("rooms.settings") : t("rooms.createTitle")}
        description={room ? undefined : t("rooms.createLead")}
        submitLabel={room ? t("common:actions.save") : t("rooms.createAction")}
      >
        <form.AppField name="title" validators={{ onChange: roomTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("rooms.titleField")}
              maxLength={SCHOOL_NAME_MAX}
              placeholder={t("rooms.titlePlaceholder")}
            />
          )}
        </form.AppField>

        <div>
          <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("rooms.audienceLabel")}</p>
          <Segmented
            label={t("rooms.audienceLabel")}
            className="w-full"
            value={audience}
            onChange={(next) => form.setFieldValue("audience", next)}
            options={[
              { value: school.RoomAudience.FRIENDS, label: t("rooms.audience.friends") },
              { value: school.RoomAudience.PUBLIC, label: t("rooms.audience.public") },
              { value: school.RoomAudience.INVITED, label: t("rooms.audience.invited") },
            ]}
          />
          <p className="px-1 pt-1.5 text-xs text-ink-faint">
            {t(`rooms.audienceHint.${audienceKey(audience)}`)}
          </p>
        </div>
        <div>
          <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("timer.mode")}</p>
          <Segmented
            label={t("timer.mode")}
            className="w-full"
            value={mode}
            onChange={(next) => form.setFieldValue("mode", next)}
            options={[
              { value: school.StudyMode.POMODORO, label: t("timer.pomodoro") },
              { value: school.StudyMode.STOPWATCH, label: t("timer.stopwatch") },
            ]}
          />
        </div>
        <form.AppField name="memberCap" validators={{ onChange: roomCapRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("rooms.cap")}
              hint={t("rooms.capHint")}
              type="number"
              inputMode="numeric"
              min={ROOM_CAP.min}
              max={ROOM_CAP.max}
            />
          )}
        </form.AppField>

        {room && mode !== roomFormOf(room).mode && (
          <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">
            {t("rooms.modeChangeNote")}
          </p>
        )}
        {!room && (
          <>
            <form.AppField name="subjectId">
              {(field) => (
                <field.Control>
                  {(value: string, change) => (
                    <SubjectSelect label={t("rooms.mySubject")} value={value} onChange={change} />
                  )}
                </field.Control>
              )}
            </form.AppField>

            <div>
              <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">
                {t("rooms.inviteFriends")}
              </p>
              <form.AppField name="invitees">
                {(field) => (
                  <field.Control>
                    {(value: common.UserSummary[], change) => (
                      <PeoplePicker
                        picked={value}
                        onChange={change}
                        className="max-h-64 overflow-y-auto"
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            </div>
          </>
        )}
      </FormDialog>
    </form.AppForm>
  );
}
