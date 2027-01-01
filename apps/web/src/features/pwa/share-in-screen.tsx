import { Link, useNavigate } from "@tanstack/react-router";
import { PenLine, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Card } from "#/components/ui/card";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { ChooseChat } from "#/features/chat/pick-chat";
import { openCompose } from "#/features/notes";
import { clearShared, handShared, readShared, type SharedIn } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";

/**
 * `/share-in`: what another app shared with the installed web app (the manifest's
 * `share_target`), and where it goes on: a chat, a new note or a new story, the same choices
 * as the phone app's share screen. The composer of the choice opens with it attached; nothing
 * is sent from here. `text` is what the address carried when no service worker kept the share
 * (its files are lost then).
 */
export function ShareInScreen({ text }: { text?: string }) {
  const { t } = useTranslation(["chat", "common"]);
  const nameOf = useNameOf();
  const me = useMe();
  const navigate = useNavigate();
  const [shared, setShared] = useState<SharedIn | null>();

  useEffect(() => {
    let live = true;
    void readShared()
      .catch(() => undefined)
      .then((kept) => {
        if (live) setShared(kept ?? (text ? { text, files: [] } : null));
      });
    return () => {
      live = false;
    };
  }, [text]);

  if (shared === undefined)
    return (
      <Page title={t("shareIn.title")} back="/map">
        <Skeleton className="h-20 rounded-card" />
      </Page>
    );
  if (shared === null || (!shared.text && shared.files.length === 0))
    return (
      <Page title={t("shareIn.title")} back="/map">
        <EmptyState emoji="📮" title={t("shareIn.empty")} body={t("shareIn.emptyBody")} />
      </Page>
    );

  /** Gives the share to a composer and forgets the copy that waited. */
  const hand = (to: Parameters<typeof handShared>[0]) => {
    handShared(to, shared);
    void clearShared();
  };
  const pictures = shared.files.filter((file) => file.type.startsWith("image/"));
  const others = shared.files.length - pictures.length;
  const visual = pictures.length > 0 || shared.files.some((file) => file.type.startsWith("video/"));
  // What a note takes of it; a document or a sound goes to a talk only.
  const notable = visual || shared.text !== "";

  return (
    <Page title={t("shareIn.title")} back="/map">
      <Heading level={3} className="mb-2 px-1">
        {t("shareIn.lead")}
      </Heading>
      <Card className="flex flex-col gap-2 p-4" data-testid="shared-in">
        {shared.text && (
          <p className="line-clamp-4 text-sm break-words whitespace-pre-wrap">{shared.text}</p>
        )}
        {pictures.length > 0 && <Pictures files={pictures.slice(0, PICTURES)} />}
        {others > 0 && (
          <p className="text-sm font-bold text-ink-soft">{t("shareIn.files", { count: others })}</p>
        )}
      </Card>
      <p className="mt-2 flex flex-wrap items-center gap-x-2 px-1 text-xs text-ink-soft">
        {t("shareIn.as", { name: nameOf({ user: me?.user }) })}
        <Link
          to="/settings/accounts"
          search={{ sharing: true }}
          className="inline-flex min-h-11 items-center font-black text-brand-strong"
        >
          {t("shareIn.switchAccount")}
        </Link>
      </p>

      {/* Above the talks, which are read late: nothing under them to push down. */}
      <div className="mb-6 flex flex-col gap-2">
        {notable && (
          <Button
            variant="secondary"
            icon={<PenLine className="size-4" />}
            onClick={() => {
              hand("note");
              void navigate({ to: "/notes", replace: true }).then(() => openCompose());
            }}
          >
            {t("shareIn.note")}
          </Button>
        )}
        {visual && (
          <Button
            variant="secondary"
            icon={<Sparkles className="size-4" />}
            onClick={() => {
              hand("story");
              void navigate({ to: "/lookback", search: { kind: "story" }, replace: true });
            }}
          >
            {t("shareIn.story")}
          </Button>
        )}
        <Button
          variant="ghost"
          onClick={() => {
            void clearShared();
            void navigate({ to: "/map", replace: true });
          }}
        >
          {t("common:actions.cancel")}
        </Button>
      </div>

      <ChooseChat
        onPicked={(conversationId) => {
          hand(`chat:${conversationId}`);
          void navigate({ to: "/chat/$conversationId", params: { conversationId }, replace: true });
        }}
      />
    </Page>
  );
}

/** This many of the pictures are shown, as in the app. */
const PICTURES = 6;

function Pictures({ files }: { files: File[] }) {
  const [urls, setUrls] = useState<string[]>([]);
  const held = useRef(files);
  useEffect(() => {
    const made = held.current.map((file) => URL.createObjectURL(file));
    setUrls(made);
    return () => {
      for (const url of made) URL.revokeObjectURL(url);
    };
  }, []);
  return (
    <div className="flex flex-wrap gap-2">
      {files.map((file, index) => (
        <span
          key={`${index} ${file.name}`}
          className="size-16 overflow-hidden rounded-xl bg-surface-2"
        >
          {urls[index] && <img src={urls[index]} alt="" className="size-full object-cover" />}
        </span>
      ))}
    </div>
  );
}
