import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, type common, toMillis } from "@tokuly/api";
import { playTime, readTimeline, storeCreated, storeUpdated } from "@tokuly/core/chat";
import { POV_FIELD_OF_REASON, POV_NOTE_MAX, povNoteRule } from "@tokuly/core/chat/rules";
import { Image } from "expo-image";
import { BookmarkCheck, Camera, Clapperboard, Clock, ImagePlus, X } from "lucide-react-native";
import { createContext, useContext, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { useNameOf } from "#/components/identity";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { TextInput } from "#/components/sheet-text";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import type { LocalMedia } from "#/features/media/posts";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { povClient, useCapabilities, useWho } from "./data";
import { useLive } from "./live";
import { type OutgoingFile, send } from "./outbox";

/**
 * POV, as the web's `pov.tsx` and `pov-camera.tsx`: one asks the other person of a direct
 * conversation, or everyone in a group, for what they see right now; the request waits in the
 * conversation with its time running out, is answered with photos or a short video taken on the
 * spot (in a group by each member once), declined (direct only) or taken back; an answer
 * disappears after a while unless the person who asked saves it.
 */

/** A POV answer holds at most this many photos and videos. */
const MAX_SHOTS = 4;
/** A POV video is a glimpse, not a film. */
const MAX_VIDEO_SECONDS = 15;
const CAPTION_MAX = 500;
const NOTE_IDEAS = ["now", "doing", "show"] as const;
/** The ink on the app's bright fills (sun, lime), in both themes. */
const INK_ON_BRIGHT = "#17122b";

/** What the conversation on screen gives the POV parts drawn inside its messages. */
interface PovContextValue {
  /** The other person of the direct conversation; unset in a group. */
  peer: common.UserSummary | undefined;
  /** The conversation is a group: everyone else is asked. */
  group: boolean;
  /** The viewer may write here: a request can be answered. */
  writable: boolean;
  /** Opens the camera sheet for a request. */
  answer(requestId: string): void;
  /** Brings a message on screen (the answer to a request). */
  jumpTo(messageId: string): void;
}

const PovContext = createContext<PovContextValue | null>(null);
export const PovProvider = PovContext.Provider;

/** Milliseconds until `targetMs`, counting down once a second (0 when it has passed or is unset). */
export function useCountdown(targetMs: number): number {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, targetMs - now);
  const running = targetMs > 0 && left > 0;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return targetMs > 0 ? left : 0;
}

/** "Ask for a POV": an optional short note, then the request goes into the conversation. */
export function PovRequestSheet({
  visible,
  conversationId,
  peer,
  onClose,
  onSent,
}: {
  visible: boolean;
  conversationId: string;
  /** Unset in a group, where everyone else is asked. */
  peer: common.UserSummary | undefined;
  onClose(): void;
  /** The request is in the conversation: the screen scrolls to it. */
  onSent(): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { povAnswerSeconds } = useCapabilities();
  const form = useAppForm({
    defaultValues: { note: "" },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() =>
          povClient().requestPov({ conversationId, note: value.note.trim() }),
        );
        if (!response) return;
        if (response.message) storeCreated(queryClient, response.message);
        useLive.getState().setOpenPov(conversationId, response.request);
        formApi.reset();
        onClose();
        onSent();
      } catch (error) {
        showRefusal(formApi, error, POV_FIELD_OF_REASON, "chat");
      }
    },
  });
  const { submitting } = useSubmitting(form);

  return (
    <Sheet visible={visible} onClose={onClose} dismissible={!submitting} testID="pov-request-sheet">
      <FormScrollView contentContainerClassName="gap-3 px-2 pt-1">
        <Text className="text-center text-base font-black text-ink">{t("pov.requestTitle")}</Text>
        <Text className="text-sm leading-5 text-ink-soft">
          {peer
            ? t("pov.requestLead", {
                count: Math.round(povAnswerSeconds / 3600),
                name: nameOf({ user: peer }),
                hours: Math.round(povAnswerSeconds / 3600),
              })
            : t("pov.requestLeadGroup", {
                count: Math.round(povAnswerSeconds / 3600),
                hours: Math.round(povAnswerSeconds / 3600),
              })}
        </Text>
        <View className="flex-row flex-wrap gap-2">
          {NOTE_IDEAS.map((idea) => (
            <Pressable
              key={idea}
              testID={`pov-idea-${idea}`}
              accessibilityRole="button"
              onPress={() => form.setFieldValue("note", t(`pov.ideas.${idea}`))}
              className="rounded-full border-2 border-line bg-surface px-3 py-1 active:bg-surface-2"
            >
              <Text className="text-sm font-bold text-ink">{t(`pov.ideas.${idea}`)}</Text>
            </Pressable>
          ))}
        </View>
        <SentFields sending={submitting}>
          <form.AppField name="note" validators={{ onChange: povNoteRule }}>
            {(field) => (
              <field.TextField
                namespace="chat"
                testID="pov-note"
                label={t("pov.note")}
                placeholder={t("pov.notePlaceholder")}
                maxLength={POV_NOTE_MAX}
                multiline
              />
            )}
          </form.AppField>
        </SentFields>
        <form.AppForm>
          <form.SubmitButton
            testID="pov-request-send"
            block
            icon={<Camera size={18} color={colors["on-brand"]} />}
          >
            {t("pov.request")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}

/** What happened to a POV request is shown at once, without waiting for the event that follows. */
function storeRequest(queryClient: QueryClient, request: chat.PovRequest): void {
  const messages = readTimeline(queryClient, request.conversationId)?.messages ?? [];
  // An answer in a group is a request of its own: only the answer shows it.
  if (!request.parentId) {
    useLive.getState().setOpenPov(request.conversationId, request);
    const asked = messages.find((message) => message.id === request.requestMessageId);
    if (asked) storeUpdated(queryClient, { ...asked, povRequest: request }, false);
  }
  const answer = messages.find((message) => message.id === request.replyMessageId);
  if (answer?.povReply && request.saved)
    storeUpdated(
      queryClient,
      { ...answer, povReply: { ...answer.povReply, saved: true, expiresAt: undefined } },
      false,
    );
}

/**
 * The actions on a POV request: decline (the person asked), cancel or save the answer (the requester).
 * In a group an answer is saved by its own request, `povReply.requestId`.
 */
export function usePovActions(requestId: string | undefined) {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const run = async (work: (requestId: string) => Promise<{ request?: chat.PovRequest }>) => {
    if (!requestId) return;
    setBusy(true);
    try {
      const response = await asAccount(() => work(requestId));
      if (response?.request) storeRequest(queryClient, response.request);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "chat" }));
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    decline: () => run((id) => povClient().declinePov({ requestId: id })),
    cancel: () => run((id) => povClient().cancelPov({ requestId: id })),
    save: () => run((id) => povClient().savePov({ requestId: id })),
  };
}

/** A POV request in the conversation, with what the viewer can do about it. */
export function PovRequestCard({ message, myId }: { message: chat.Message; myId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const context = useContext(PovContext);
  const who = useWho(message.conversationId);
  const request = message.povRequest;
  const actions = usePovActions(request?.id);
  const left = useCountdown(
    request?.state === chat.PovState.OPEN ? toMillis(request.expiresAt) : 0,
  );
  if (!request) return null;
  const mine = request.requesterId === myId;
  const group = context?.group ?? false;
  const name = nameOf({ user: group ? who(message.sender) : context?.peer });
  const open = request.state === chat.PovState.OPEN && left > 0;
  const answered = request.answeredBy.includes(myId);

  const status = (() => {
    switch (request.state) {
      case chat.PovState.OPEN:
        return left > 0
          ? t("pov.timeLeft", { time: playTime(left / 1000) })
          : t("pov.state.expired");
      case chat.PovState.ANSWERED:
        return t("pov.state.answered");
      case chat.PovState.DECLINED:
        return mine ? t("pov.state.declinedByThem", { name }) : t("pov.state.declined");
      case chat.PovState.CANCELLED:
        return t("pov.state.cancelled");
      default:
        return t("pov.state.expired");
    }
  })();

  return (
    <View className="items-center px-6 py-2">
      <View
        testID="pov-request"
        className="w-72 max-w-full items-center gap-2 rounded-card border-2 border-line bg-surface p-4"
      >
        <View className="size-12 items-center justify-center rounded-2xl bg-sun">
          <Camera size={24} color={INK_ON_BRIGHT} />
        </View>
        <Text className="text-center font-black text-ink">
          {mine
            ? group
              ? t("pov.askedEveryone")
              : t("pov.askedByMe", { name })
            : t("pov.askedByThem", { name })}
        </Text>
        {request.note ? (
          <Text className="text-center text-sm text-ink-soft">「{request.note}」</Text>
        ) : null}
        <View className="flex-row items-center gap-1">
          {open && <Clock size={14} color={colors.brand} />}
          <Text
            testID="pov-status"
            className={`text-xs font-bold ${open ? "text-brand" : "text-ink-faint"}`}
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {status}
          </Text>
        </View>
        {group && request.answeredBy.length > 0 && (
          <Text testID="pov-answered" className="text-xs font-bold text-ink-soft">
            {answered
              ? t("pov.youAnswered")
              : t("pov.answeredCount", { count: request.answeredBy.length })}
          </Text>
        )}
        {open && !mine && !answered && context?.writable && (
          <View className="mt-1 flex-row flex-wrap justify-center gap-2">
            <Button
              testID="pov-answer"
              size="sm"
              variant="lime"
              icon={<Camera size={16} color={INK_ON_BRIGHT} />}
              onPress={() => context.answer(request.id)}
            >
              {t("pov.answer")}
            </Button>
            {!group && (
              <Button
                testID="pov-decline"
                size="sm"
                variant="ghost"
                loading={actions.busy}
                onPress={() => void actions.decline()}
              >
                {t("pov.decline")}
              </Button>
            )}
          </View>
        )}
        {open && mine && (
          <Button
            center
            testID="pov-cancel"
            size="sm"
            variant="ghost"
            loading={actions.busy}
            onPress={() => void actions.cancel()}
          >
            {t("pov.cancel")}
          </Button>
        )}
        {request.state === chat.PovState.ANSWERED && request.replyMessageId && context && (
          <Button
            center
            testID="pov-view"
            size="sm"
            variant="secondary"
            onPress={() => context.jumpTo(request.replyMessageId)}
          >
            {t("pov.view")}
          </Button>
        )}
      </View>
    </View>
  );
}

/** The line under a POV answer: how long it still lives, and "save" for the person who asked. */
export function PovReplyFooter({
  message,
  myId,
  onBrand,
}: {
  message: chat.Message;
  myId: string;
  /** Drawn inside the viewer's own bubble. */
  onBrand: boolean;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const reply = message.povReply;
  const actions = usePovActions(reply?.requestId);
  const left = useCountdown(
    reply && !reply.saved && !reply.expired ? toMillis(reply.expiresAt) : 0,
  );
  if (!reply) return null;
  const asker = reply?.requesterId === myId;
  const ink = onBrand ? colors["on-brand"] : colors["ink-soft"];
  const soft = `text-[11px] font-bold ${onBrand ? "text-on-brand" : "text-ink-soft"}`;

  return (
    <View testID="pov-reply" className="flex-row items-center gap-2">
      <Camera size={14} color={ink} />
      {reply.saved ? (
        <View className="flex-row items-center gap-1">
          <BookmarkCheck size={14} color={ink} />
          <Text className={soft}>{t("pov.saved")}</Text>
        </View>
      ) : (
        <Text className={soft} style={{ fontVariant: ["tabular-nums"] }}>
          {left > 0 ? t("pov.disappearsIn", { time: playTime(left / 1000) }) : t("pov.replyLabel")}
        </Text>
      )}
      {asker && !reply.saved && !reply.expired && !message.id.startsWith("pending:") && (
        <Pressable
          testID="pov-save"
          accessibilityRole="button"
          accessibilityState={{ disabled: actions.busy }}
          disabled={actions.busy}
          onPress={() => void actions.save()}
          hitSlop={8}
          className="ml-auto rounded-full bg-lime px-2.5 py-0.5"
        >
          <Text className="text-[11px] font-bold" style={{ color: INK_ON_BRIGHT }}>
            {t("pov.save")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}

/** A POV request is waiting: how long is left, and the way to it. */
export function PovBanner({
  conversationId,
  myId,
  onOpen,
}: {
  conversationId: string;
  myId: string;
  onOpen(messageId: string): void;
}) {
  const { t } = useTranslation("chat");
  const request = useLive((state) => state.openPov[conversationId]);
  const left = useCountdown(request ? toMillis(request.expiresAt) : 0);
  if (!request || left <= 0 || request.answeredBy.includes(myId)) return null;
  const mine = request.requesterId === myId;
  return (
    <Pressable
      testID="pov-banner"
      accessibilityRole="button"
      onPress={() => onOpen(request.requestMessageId)}
      className="flex-row items-center gap-3 border-b border-line bg-sun/25 px-4 py-2"
    >
      <View className="size-8 items-center justify-center rounded-full bg-sun">
        <Camera size={16} color={INK_ON_BRIGHT} />
      </View>
      <Text numberOfLines={1} className="min-w-0 flex-1 text-sm font-black text-ink">
        {mine
          ? t(request.targetId ? "pov.banner.waiting" : "pov.banner.waitingGroup")
          : t("pov.banner.asked")}
      </Text>
      <Text className="text-xs font-bold text-ink-soft" style={{ fontVariant: ["tabular-nums"] }}>
        {t("pov.timeLeft", { time: playTime(left / 1000) })}
      </Text>
    </Pressable>
  );
}

function shotOf(media: LocalMedia): OutgoingFile {
  return {
    kind: media.kind,
    uri: media.uri,
    name: media.name,
    type: media.contentType,
    width: media.width,
    height: media.height,
    durationSeconds: media.duration,
  };
}

/**
 * Answers a POV request: photos or a short video from the camera (or the library, as the web's
 * file chooser), up to four, with a line to go with them; sent as the answer to the request.
 */
export function PovAnswerSheet({
  conversationId,
  requestId,
  onClose,
  onSent,
}: {
  conversationId: string;
  /** The request being answered; `null` closes the sheet. */
  requestId: string | null;
  onClose(): void;
  onSent(): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [shots, setShots] = useState<OutgoingFile[]>([]);
  const [caption, setCaption] = useState("");
  // Another request's sheet starts empty.
  const [shotsOf, setShotsOf] = useState(requestId);
  if (requestId !== shotsOf) {
    setShotsOf(requestId);
    setShots([]);
    setCaption("");
  }
  const room = Math.max(0, MAX_SHOTS - shots.length);
  const adder = useAddMedia({
    rules: { kinds: ["image", "video"], max: room, maxVideoSeconds: MAX_VIDEO_SECONDS },
    onAdd: (added) => setShots((held) => [...held, ...added.map(shotOf)].slice(0, MAX_SHOTS)),
  });

  const submit = () => {
    if (!requestId || shots.length === 0) return;
    send(queryClient, conversationId, {
      text: caption.trim(),
      files: shots,
      povRequestId: requestId,
    });
    onClose();
    onSent();
  };

  return (
    <>
      <Sheet visible={requestId !== null} onClose={onClose} testID="pov-answer-sheet">
        <View className="gap-3 px-2 pt-1">
          <Text className="text-center text-base font-black text-ink">{t("pov.cameraTitle")}</Text>
          <Text className="text-center text-sm text-ink-soft">{t("pov.cameraLead")}</Text>
          <View className="flex-row gap-2">
            <View className="flex-1">
              <Button
                testID="pov-camera"
                block
                variant="secondary"
                disabled={room <= 0}
                icon={<Camera size={18} color={colors.ink} />}
                onPress={adder.openCamera}
              >
                {t("pov.openCamera")}
              </Button>
            </View>
            <View className="flex-1">
              <Button
                testID="pov-library"
                block
                variant="secondary"
                disabled={room <= 0}
                icon={<ImagePlus size={18} color={colors.ink} />}
                onPress={adder.openLibrary}
              >
                {t("pov.pick")}
              </Button>
            </View>
          </View>
          {shots.length > 0 && (
            <>
              <View
                testID="pov-shots"
                accessibilityLabel={t("pov.shots")}
                className="flex-row flex-wrap gap-2"
              >
                {shots.map((shot, index) => (
                  <View key={shot.uri}>
                    {shot.kind === "video" ? (
                      <View className="size-20 items-center justify-center gap-0.5 rounded-2xl bg-ink">
                        <Clapperboard size={24} color={colors.surface} />
                        {shot.durationSeconds ? (
                          <Text className="text-[11px] font-bold text-surface">
                            {playTime(shot.durationSeconds)}
                          </Text>
                        ) : null}
                      </View>
                    ) : (
                      <Image
                        source={shot.uri}
                        contentFit="cover"
                        style={{ width: 80, height: 80, borderRadius: 16 }}
                      />
                    )}
                    <Pressable
                      testID={`pov-shot-remove-${index}`}
                      accessibilityRole="button"
                      accessibilityLabel={t("actions.remove")}
                      hitSlop={8}
                      onPress={() => setShots((held) => held.filter((_, at) => at !== index))}
                      className="absolute -top-1.5 -right-1.5 rounded-full bg-ink p-1"
                    >
                      <X size={12} color={colors.surface} />
                    </Pressable>
                  </View>
                ))}
              </View>
              <TextInput
                testID="pov-caption"
                accessibilityLabel={t("pov.caption")}
                placeholder={t("pov.caption")}
                placeholderTextColor={colors["ink-faint"]}
                value={caption}
                maxLength={CAPTION_MAX}
                onChangeText={setCaption}
                className="h-11 rounded-control border-2 border-line bg-surface px-4 text-base text-ink"
              />
            </>
          )}
          <Button
            testID="pov-send"
            block
            variant="lime"
            disabled={shots.length === 0}
            onPress={submit}
          >
            {t("pov.send")}
          </Button>
        </View>
      </Sheet>
      {adder.node}
    </>
  );
}
