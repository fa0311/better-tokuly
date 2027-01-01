import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { common, spaces, toMillis } from "@tokuly/api";
import { REFUSED } from "@tokuly/core/actions";
import { formatNumber } from "@tokuly/core/format";
import { shortAddress } from "@tokuly/core/hosts";
import {
  answerSpace,
  inTheirPlaces,
  isModerator,
  onStage,
  patchSpace,
  STAGE_TOAST,
} from "@tokuly/core/spaces";
import { SPACES_ANSWERS } from "@tokuly/core/spaces/answers";
import {
  Ban,
  ChevronDown,
  ExternalLink,
  Hand,
  Headphones,
  Mic,
  MoreHorizontal,
  Pencil,
  Pin,
  Power,
  UserPlus,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserRow, useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { LoadMore } from "#/components/ui/load-more";
import { Menu, type MenuAction } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { OfflineLine } from "#/components/ui/offline-line";
import { HeaderButton, PageHeader } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { EmojiText } from "#/features/emoji";
import { useRoomOnMap, useSlotMenu, useSubjectMenu } from "#/features/engagement";
import { useVoice, useVoices, voice } from "#/features/voice";
import { VoiceBar, VoiceButton, VoiceEntrance } from "#/features/voice/bar";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useHideTabBar } from "#/stores/shell";
import { spaceClient, useFriendsInRooms, useParticipants, useSpacesConfig } from "../api";
import { AudienceLabel, LiveBadge, TagList } from "../parts";
import { enterSpace, expectEnd, roleChanged } from "../session";
import { SpaceForm } from "../space-form";
import { useRoomAction } from "./actions";
import { AudienceTile, PersonSheet, StageTile } from "./people";
import { ReactionBar, ReactionLayer } from "./reactions";
import { BansDialog, InvitesDialog, PinDialog } from "./room-dialogs";

const Role = spaces.SpaceRole;

type Sheet = "pin" | "invites" | "bans" | "edit" | "end" | "leave" | null;

/**
 * A room that is on: the stage, the audience, and what the viewer can do in
 * it. From outside it is a preview with a way in; inside it is the room
 * itself, which keeps playing when the person goes elsewhere in the app.
 */
export function LiveRoom({ space }: { space: spaces.Space }) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("spaces");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const config = useSpacesConfig().data;
  const active = useVoice((state) =>
    state.active?.kind === "space" && state.active.id === space.id ? state.active : null,
  );
  const inside = active !== null;
  useHideTabBar();

  const spaceId = space.id;
  const viewer = space.viewer;
  const myRole = viewer?.role ?? Role.UNSPECIFIED;
  const iAmHost = myRole === Role.HOST;
  const moderator = isModerator(myRole);
  const staged = inside && onStage(myRole);
  const voices = useVoices("space", spaceId);
  // The audience is listed to people inside: asked once the server has the person in (the join
  // and the first read would otherwise race, and the room would stay empty).
  const everyone = useParticipants(
    spaceId,
    spaces.ParticipantFilter.UNSPECIFIED,
    (inside && Boolean(viewer?.inside)) || moderator,
  );
  const [places, setPlaces] = useState<string[]>([]);
  const listeners = inTheirPlaces(
    (everyone.data ?? []).filter((entry) => !onStage(entry.role)),
    places,
  );
  const drawn = listeners.map((entry) => entry.user?.id ?? "");
  if (drawn.join() !== places.join()) setPlaces(drawn);
  // Whoever raised it last is at the end, so a new hand moves nobody.
  const hands = listeners
    .filter((entry) => entry.handRaisedAt)
    .sort((a, b) => toMillis(a.handRaisedAt) - toMillis(b.handRaisedAt));

  const [selected, setSelected] = useState<spaces.SpaceParticipant | null>(null);
  const [sheet, setSheet] = useState<Sheet>(null);
  const [entering, setEntering] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const act = useRoomAction(spaceId);
  const subject = { type: common.SubjectType.SPACE, id: spaceId };
  const more = useSubjectMenu(subject, {
    title: t("share.title", { title: space.title }),
    label: space.title,
    report: !iAmHost,
  });

  const inRooms = useFriendsInRooms();
  const onMap = useSlotMenu(
    useRoomOnMap(
      { id: spaceId },
      [
        ...space.stage,
        ...listeners,
        ...(inRooms.data ?? []).filter(({ place }) => place.id === spaceId),
      ].flatMap(({ user }) => user?.id ?? []),
    ),
    {},
  );

  const enter = async () => {
    setEntering(true);
    await enterSpace(queryClient, space);
    setEntering(false);
  };
  useJoinAsked(spaceId, !inside, () => void enter());
  const leave = async () => {
    setLeaving(true);
    await voice.leave();
    void navigate({ to: "/spaces" });
  };
  const end = async () => {
    setLeaving(true);
    try {
      expectEnd(spaceId);
      await answerSpace(queryClient, spaceId, spaceClient().endSpace({ spaceId }));
      await voice.leave();
      say(SPACES_ANSWERS, "toast.ended");
      setSheet(null);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "spaces" }));
      return REFUSED;
    } finally {
      setLeaving(false);
    }
  };
  const setHand = (raised: boolean) =>
    act.mutate({
      call: () => spaceClient().setHandRaised({ spaceId, raised }),
      after: () =>
        patchSpace(queryClient, spaceId, (loaded) =>
          loaded.viewer ? { ...loaded, viewer: { ...loaded.viewer, handRaised: raised } } : loaded,
        ),
    });
  const answerInvite = (accept: boolean) =>
    act.mutate({
      call: async () => {
        const { me } = await spaceClient().respondToStageInvite({ spaceId, accept });
        patchSpace(queryClient, spaceId, (loaded) =>
          loaded.viewer
            ? {
                ...loaded,
                viewer: {
                  ...loaded.viewer,
                  stageInvited: false,
                  role: me?.role ?? loaded.viewer.role,
                  handRaised: false,
                },
              }
            : loaded,
        );
        if (me && onStage(me.role)) roleChanged(spaceId, me.role);
      },
      said: accept
        ? () => say(SPACES_ANSWERS, "toast.youAreOnStage", {}, { id: STAGE_TOAST })
        : undefined,
    });
  const stepDown = () =>
    act.mutate({
      call: async () => {
        await spaceClient().moveToAudience({ spaceId, userId: "" });
        patchSpace(queryClient, spaceId, (loaded) =>
          loaded.viewer ? { ...loaded, viewer: { ...loaded.viewer, role: Role.LISTENER } } : loaded,
        );
        roleChanged(spaceId, Role.LISTENER);
      },
      said: () => say(SPACES_ANSWERS, "toast.backToAudience", {}, { id: STAGE_TOAST }),
    });

  // In a public room anyone inside may bring friends; otherwise that is the moderators' call.
  const mayInvite = moderator || (inside && space.audience === spaces.SpaceAudience.PUBLIC);
  const menu: MenuAction[] = [
    ...(mayInvite
      ? [{ label: t("menu.invite"), icon: <UserPlus />, onSelect: () => setSheet("invites") }]
      : []),
    ...(moderator
      ? [{ label: t("menu.pin"), icon: <Pin />, onSelect: () => setSheet("pin") }]
      : []),
    ...(iAmHost
      ? [{ label: t("menu.edit"), icon: <Pencil />, onSelect: () => setSheet("edit") }]
      : []),
    ...(moderator
      ? [{ label: t("menu.bans"), icon: <Ban />, onSelect: () => setSheet("bans") }]
      : []),
    ...(staged && !iAmHost
      ? [{ label: t("menu.stepDown"), icon: <ChevronDown />, onSelect: stepDown }]
      : []),
    ...onMap,
    ...more.actions,
    ...(iAmHost
      ? [
          {
            label: t("menu.end"),
            icon: <Power />,
            danger: true,
            onSelect: () => setSheet("end"),
          },
        ]
      : []),
  ];

  const hiddenListeners = everyone.hiddenCount;
  return (
    <div
      className="relative flex h-full flex-col"
      data-testid="live-room"
      data-mic-published={active ? String(active.micPublished) : undefined}
    >
      <PageHeader
        sticky={false}
        width="medium"
        start={
          <HeaderButton to="/spaces" label={t(inside ? "room.minimize" : "room.back")}>
            <ChevronDown className="size-6" />
          </HeaderButton>
        }
        heading={
          <div className="relative flex min-w-0 flex-1 items-center gap-2 self-stretch">
            <OfflineLine className="absolute inset-x-0 bottom-0.5" />
            <LiveBadge />
            <span
              className="inline-flex items-center gap-1 text-sm font-black text-ink-soft"
              data-testid="listener-count"
            >
              <Headphones className="size-4" aria-hidden />
              <span aria-hidden>{formatNumber(i18n.language, space.listenerCount)}</span>
              <span className="sr-only">
                {t("room.listenerCount", { count: space.listenerCount })}
              </span>
            </span>
          </div>
        }
        actions={
          <Menu
            title={space.title}
            trigger={
              <Button variant="ghost" size="icon-sm" aria-label={t("room.more")}>
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={menu}
          />
        }
      />

      <Scroller className="min-h-0 flex-1">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 pt-5 pb-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="flex min-w-0 flex-col gap-4">
            <div>
              <AudienceLabel audience={space.audience} className="text-ink-faint" />
              <h1 className="mt-1 text-2xl leading-snug font-black break-words">
                <EmojiText text={space.title} />
              </h1>
              <TagList tags={space.tags} className="mt-2" />
            </div>

            <PinnedNote pin={space.pin} onEdit={moderator ? () => setSheet("pin") : undefined} />

            <section aria-label={t("room.stage")}>
              <Heading level={4} icon={<Mic />} className="mb-2">
                {t("room.stage")}{" "}
                <span className="text-ink-faint">
                  {space.stage.length}/{space.maxSpeakers || config?.maxSpeakers || 10}
                </span>
              </Heading>
              <ul
                className="grid grid-cols-3 gap-2 sm:grid-cols-4 xl:grid-cols-5"
                data-testid="stage"
              >
                {space.stage.map((entry) => (
                  <StageTile
                    key={entry.user?.id}
                    participant={entry}
                    voices={voices}
                    onOpen={() => setSelected(entry)}
                  />
                ))}
              </ul>
            </section>
          </div>

          <div className="flex min-w-0 flex-col gap-5">
            {/* Always there, one row high: hands come and go while the audience under them is being pressed. */}
            {moderator && (
              <section aria-label={t("room.hands")} data-testid="hands">
                <Heading level={4} className="mb-2">
                  ✋ {t("room.hands")}
                  {hands.length > 0 && <span className="ml-2 text-ink-faint">{hands.length}</span>}
                </Heading>
                <ul className="scrollbar-none -mx-4 flex h-12 items-center gap-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
                  {hands.length === 0 && (
                    <li className="text-sm font-bold text-ink-faint">{t("room.handsEmpty")}</li>
                  )}
                  {hands.map((entry) => (
                    <li key={entry.user?.id} className="w-72 shrink-0">
                      <UserRow user={entry.user} size="sm" outlined link={false} hideHandle>
                        <Button
                          size="sm"
                          variant="lime"
                          disabled={act.isPending}
                          onClick={() =>
                            act.mutate({
                              call: () =>
                                spaceClient().inviteToStage({
                                  spaceId,
                                  userId: entry.user?.id ?? "",
                                }),
                              said: () =>
                                say(SPACES_ANSWERS, "toast.onStage", {
                                  name: nameOf({ user: entry.user }),
                                }),
                            })
                          }
                        >
                          {t("room.bringUp")}
                        </Button>
                      </UserRow>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section aria-label={t("room.audience")}>
              <Heading level={4} icon={<Headphones />} className="mb-2">
                {t("room.audience")}
              </Heading>
              {inside || moderator ? (
                notRead(everyone.paging) ? (
                  <NotRead compact query={everyone.paging} namespace="spaces" loading={null} />
                ) : (
                  <>
                    {listeners.length > 0 && (
                      <ul
                        className="grid grid-cols-4 gap-1 sm:grid-cols-6 lg:grid-cols-4"
                        data-testid="audience"
                      >
                        {listeners.map((entry) => (
                          <AudienceTile
                            key={entry.user?.id}
                            participant={entry}
                            voices={voices}
                            onOpen={() => setSelected(entry)}
                          />
                        ))}
                      </ul>
                    )}
                    <LoadMore query={everyone.paging} />
                    {/* People who keep their online status to themselves are counted, never named. */}
                    {hiddenListeners > 0 && (
                      <p
                        className="mt-2 text-xs font-bold text-ink-faint"
                        data-testid="hidden-count"
                      >
                        {t(listeners.length > 0 ? "room.hiddenMore" : "room.hiddenOnly", {
                          count: hiddenListeners,
                        })}
                      </p>
                    )}
                    {everyone.data && listeners.length === 0 && hiddenListeners === 0 && (
                      <p className="rounded-2xl border-2 border-dashed border-line px-4 py-5 text-center text-sm font-bold text-ink-faint">
                        {t("room.audienceEmpty")}
                      </p>
                    )}
                  </>
                )
              ) : (
                <p className="rounded-2xl bg-surface px-4 py-4 text-sm font-bold text-ink-soft">
                  {t("room.audienceOutside", { count: space.listenerCount })}
                </p>
              )}
            </section>
          </div>
        </div>
      </Scroller>

      <ReactionLayer spaceId={spaceId} />

      {active ? (
        <VoiceBar
          active={active}
          // At the foot: the room above it keeps its place when it comes and when it is answered.
          question={
            viewer?.stageInvited &&
            !onStage(myRole) && (
              <div className="flex flex-col gap-2" data-testid="stage-invite" role="status">
                <p className="font-black">🎤 {t("room.stageInvite")}</p>
                <div className="flex gap-2">
                  <Button size="sm" variant="lime" onClick={() => answerInvite(true)}>
                    {t("room.stageAccept")}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => answerInvite(false)}>
                    {t("room.stageDecline")}
                  </Button>
                </div>
              </div>
            )
          }
          above={<ReactionBar spaceId={spaceId} />}
          instead={
            staged ? undefined : (
              <VoiceButton
                label={t(viewer?.handRaised ? "room.handDown" : "room.handUp")}
                aria-pressed={Boolean(viewer?.handRaised)}
                disabled={act.isPending}
                onClick={() => setHand(!viewer?.handRaised)}
                className={cn(viewer?.handRaised && "border-transparent bg-sun text-[#17122b]")}
                data-testid="hand-toggle"
              >
                <Hand />
              </VoiceButton>
            )
          }
          leaving={leaving}
          onLeave={() => (iAmHost ? setSheet("leave") : void leave())}
        />
      ) : (
        <VoiceEntrance
          icon={<Headphones className="size-5" />}
          loading={entering}
          onClick={() => void enter()}
          hint={t("room.joinHint")}
          data-testid="join-room"
        >
          {t(viewer?.inside ? "room.rejoin" : onStage(myRole) ? "room.joinStage" : "room.join")}
        </VoiceEntrance>
      )}

      <PersonSheet
        space={space}
        participant={selected}
        onClose={() => setSelected(null)}
        run={act.mutateAsync}
      />
      <PinDialog
        space={space}
        open={sheet === "pin"}
        onOpenChange={(open) => !open && setSheet(null)}
      />
      <InvitesDialog
        space={space}
        moderator={moderator}
        open={sheet === "invites"}
        onOpenChange={(open) => !open && setSheet(null)}
      />
      <BansDialog
        space={space}
        open={sheet === "bans"}
        onOpenChange={(open) => !open && setSheet(null)}
      />
      <SpaceForm
        open={sheet === "edit"}
        onOpenChange={(open) => !open && setSheet(null)}
        space={space}
      />
      <ConfirmDialog
        open={sheet === "end"}
        onOpenChange={(open) => !open && setSheet(null)}
        title={t("confirm.endTitle")}
        description={t("confirm.endBody")}
        confirmLabel={t("menu.end")}
        danger
        send={end}
      />
      <Dialog
        open={sheet === "leave"}
        onOpenChange={(open) => !open && setSheet(null)}
        title={t("hostLeave.title")}
        description={t("hostLeave.body", {
          minutes: Math.max(1, Math.round((config?.hostGraceSeconds || 180) / 60)),
        })}
      >
        <div className="flex flex-col gap-2">
          <Button variant="danger" block loading={leaving} onClick={() => void end()}>
            {t("hostLeave.end")}
          </Button>
          <Button variant="secondary" block disabled={leaving} onClick={() => void leave()}>
            {t("hostLeave.leave")}
          </Button>
        </div>
      </Dialog>
      {more.dialogs}
    </div>
  );
}

/**
 * The note pinned in the room, in a row that is always there and always as high: it is pinned, changed
 * and taken down while people listen, and the stage under it stays. A press on it shows all of it.
 */
function PinnedNote({ pin, onEdit }: { pin?: spaces.SpacePin; onEdit?: () => void }) {
  const { t } = useTranslation("spaces");
  const [open, setOpen] = useState(false);
  const pinned = Boolean(pin?.text || pin?.url);
  const link = pin?.url && (
    <a
      href={pin.url}
      target="_blank"
      rel="noopener noreferrer nofollow"
      className="inline-flex max-w-full items-center gap-1 self-start text-sm font-bold text-brand-strong underline"
    >
      <span className="truncate">{shortAddress(pin.url)}</span>
      <ExternalLink className="size-3.5 shrink-0" />
    </a>
  );
  return (
    <aside
      className={cn(
        "flex h-16 items-center gap-3 rounded-2xl px-3.5",
        pinned ? "sticker-sm bg-sun/25" : "border-2 border-dashed border-line",
      )}
      aria-label={t("pin.label")}
      data-testid="room-pin"
    >
      <Pin className={cn("size-4 shrink-0", pinned ? "text-ink-soft" : "text-ink-faint")} />
      <div className="flex min-w-0 flex-1 flex-col">
        {!pinned && <p className="text-sm font-bold text-ink-faint">{t("pin.empty")}</p>}
        {pin?.text && (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className={cn(
              "text-left text-sm font-bold break-words",
              pin.url ? "line-clamp-1" : "line-clamp-2",
            )}
          >
            <EmojiText text={pin.text} />
          </button>
        )}
        {link}
      </div>
      {onEdit && (
        <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label={t("menu.pin")}>
          <Pencil className="size-4" />
        </Button>
      )}
      <Dialog open={open && Boolean(pin?.text)} onOpenChange={setOpen} title={t("pin.label")}>
        <div className="flex flex-col gap-3">
          <p className="leading-relaxed break-words whitespace-pre-wrap">
            <EmojiText text={pin?.text ?? ""} />
          </p>
          {link}
        </div>
      </Dialog>
    </aside>
  );
}
