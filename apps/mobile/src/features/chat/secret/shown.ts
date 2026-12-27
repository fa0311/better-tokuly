import { chat, type common } from "@tokuly/api";
import { accountOf, isSecret, personId, signed, type Timeline } from "@tokuly/core/chat";
import { peopleOf } from "@tokuly/secret-talk/client";
import { showSecret } from "@tokuly/secret-talk/view";
import { useCallback, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useNameOf } from "#/components/identity";
import { SERVER_URL } from "#/lib/config";
import { useTimeline } from "../data";
import { useSecretPeople } from "../members";
import { useOutgoing } from "../outbox";
import { attachmentsText } from "../text";
import { secretTalks, useSecretPlain, useTalkDevices, useTalkStatus, useWaitedFor } from "./talk";

/** The messages of a conversation as this phone shows them; `reading` until it knows how. */
export interface Shown {
  of(timeline: Timeline | undefined): chat.Message[];
  reading: boolean;
}

const NONE: Record<string, never> = {};
const messagesOf = (timeline: Timeline | undefined) => timeline?.messages ?? [];

/**
 * An open conversation's messages: a secret talk's as they read on this phone (its keys are brought
 * up to date when it opens, and once it is accepted), any other's as the server has them,
 * with what an anonymous group posted as itself from the group.
 */
export function useShown(conversation: chat.Conversation, me: common.UserSummary): Shown {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const { id } = conversation;
  const secret = isSecret(conversation);
  const accepted = conversation.viewer?.requestState === chat.RequestState.ACCEPTED;
  const plain = useSecretPlain(id);
  const status = useTalkStatus(id);
  const devices = useTalkDevices(id);
  const outgoing = useOutgoing(id);
  const pair = peopleOf(conversation)?.join();
  useEffect(() => {
    if (secret && accepted) secretTalks.sync(id, pair?.split(","), me.id);
  }, [secret, accepted, id, pair, me.id]);

  // One's own message that the server has and this phone did not read back yet: the bubble that
  // is on its way stands for it, so it does not turn into a placeholder in between.
  const stored = useCallback(
    (timeline: Timeline | undefined) => {
      const sending = new Set(outgoing.map((item) => item.clientId));
      return messagesOf(timeline).filter(
        (message) => personId(message.sender) !== me.id || !sending.has(message.clientId),
      );
    },
    [outgoing, me.id],
  );
  const held = useTimeline(id).data;
  const waitedFor = useWaitedFor(secret ? stored(held) : [], {
    plain: plain ?? NONE,
    status,
    myId: me.id,
    hasNewer: held?.hasNewer ?? false,
  });

  const people = useSecretPeople(conversation);
  const { name, icon } = conversation;
  const words = useMemo(
    () => ({
      unreadable: t("secret.unreadable"),
      before: t("secret.before"),
      decrypting: t("secret.decrypting"),
      attachments: attachmentsText,
      device: (change: "joined" | "left", person: chat.Person | undefined) =>
        personId(person) === me.id
          ? t(`secret.devices.${change}You`)
          : t(`secret.devices.${change}`, {
              name: nameOf({ user: accountOf(person) }) || t("people.someone"),
            }),
    }),
    [t, me.id],
  );
  const of = useCallback(
    (timeline: Timeline | undefined) => {
      if (!secret) return signed(messagesOf(timeline), { id, name, icon });
      return showSecret(stored(timeline), {
        plain: plain ?? NONE,
        status,
        myId: me.id,
        people,
        words,
        origins: [new URL(SERVER_URL).origin],
        devices,
        hasOlder: timeline?.hasOlder ?? false,
        hasNewer: timeline?.hasNewer ?? false,
        waitedFor,
      });
    },
    [secret, id, name, icon, stored, plain, status, me.id, people, words, devices, waitedFor],
  );
  return {
    of,
    reading: secret && accepted && !plain && status !== "failed",
  };
}
