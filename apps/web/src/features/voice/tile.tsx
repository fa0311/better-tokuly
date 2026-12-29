import type { common } from "@tokuly/api";
import { MicOff } from "lucide-react";
import type { ReactNode } from "react";
import { UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * Somebody who talks, in every voice room: their picture or their face, lit while they are heard, and
 * their name with whether they are muted.
 */
export function VoiceTile({
  user,
  name,
  you,
  speaking,
  mic,
  waiting,
  note,
  picture,
  mark,
  face = "lg",
  label,
  onOpen,
  className,
  "data-testid": testId = "voice-tile",
}: {
  user: common.UserSummary | undefined;
  /** In place of their own name: whose screen it is, who the server has not named. */
  name?: string;
  you?: boolean;
  speaking?: boolean;
  /** Their microphone, where the connection tells. */
  mic?: "on" | "off";
  /** Not here yet. */
  waiting?: boolean;
  /** After the name: what they are waited for. */
  note?: string;
  /** Drawn over the whole tile, in place of the face. */
  picture?: ReactNode;
  /** What they are in this room. */
  mark?: ReactNode;
  face?: "md" | "lg" | "xl";
  /** For a tile that opens something: what a screen reader calls it. */
  label?: string;
  onOpen?(): void;
  /** Its size and shape, which the room gives. */
  className?: string;
  "data-testid"?: string;
}) {
  const { t } = useTranslation("voice");
  const Tile = onOpen ? "button" : "div";
  return (
    <Tile
      {...(onOpen && { type: "button" as const, onClick: onOpen, "aria-label": label })}
      // The "speaking" mark is an inset outline: a strip of small tiles clips anything drawn outside them.
      className={cn(
        "relative grid place-items-center overflow-hidden rounded-3xl bg-[#2d274c] text-white",
        speaking && "outline-4 -outline-offset-4 outline-lime",
        waiting && "opacity-60",
        className,
      )}
      data-testid={testId}
      data-speaking={speaking || undefined}
      data-mic={mic === "on" ? "on" : undefined}
      data-waiting={waiting || undefined}
    >
      {picture ?? (
        // On a small tile the face stands over the name; a large one has room for both.
        <span className={cn(face !== "xl" && "mb-6", waiting && "animate-pulse")}>
          <Avatar user={user} size={face} outlined />
        </span>
      )}
      {mark && <span className="absolute top-2 left-2 flex max-w-[calc(100%-1rem)]">{mark}</span>}
      <span className="absolute bottom-2 left-2 flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-bold">
        {mic === "off" && (
          <MicOff
            className="size-3.5 shrink-0 text-live"
            role="img"
            aria-label={t("screen.muted")}
          />
        )}
        {name || you ? (
          <span className="truncate">{name || t("screen.you")}</span>
        ) : (
          <UserName user={user} link={false} />
        )}
        {note && <span className="shrink-0 text-white/70">· {note}</span>}
      </span>
    </Tile>
  );
}
