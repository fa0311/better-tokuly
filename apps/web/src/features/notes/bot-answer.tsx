import { Link } from "@tanstack/react-router";
import type { notes } from "@tokuly/api";
import { botAnswerSays, isAskedAgain } from "@tokuly/core/notes";
import { useEffect, useRef, useState } from "react";
import { UserFace, UserName } from "#/components/identity";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/** Where its author changes who sees a note Tokuly Bot answered: that it is asked again when more people do. */
export function BotAskedAgain({ note }: { note: notes.Note }) {
  const { t } = useTranslation("notes");
  if (!isAskedAgain(note)) return null;
  return (
    <p data-testid="bot-asked-again" className="text-xs text-ink-soft">
      {t("bot.askedAgain")}
    </p>
  );
}

/**
 * What Tokuly Bot answers to a note, on the note's card. It has its height from the first time the note is
 * shown, whatever it comes to say: three lines and one below them, so nothing moves when the answer comes; a tap
 * shows all of a longer one. Why it failed and that notes were left out, the server tells the asker alone.
 */
export function BotAnswer({ answer }: { answer: notes.NoteBotAnswer }) {
  const { t } = useTranslation("notes");
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const words = useRef<HTMLDivElement>(null);
  const says = botAnswerSays(answer);
  // Another answer, to other words, is folded again.
  const [shown, setShown] = useState(answer.text);
  if (shown !== answer.text) {
    setShown(answer.text);
    setOpen(false);
  }

  useEffect(() => {
    const element = words.current;
    if (!element || open) return;
    const look = () => setCut(element.scrollHeight > element.clientHeight + 1);
    look();
    const observer = new ResizeObserver(look);
    observer.observe(element);
    return () => observer.disconnect();
  }, [open]);
  // Its text can change while its box does not.
  useEffect(() => {
    const element = words.current;
    if (element && answer.text !== undefined && !open)
      setCut(element.scrollHeight > element.clientHeight + 1);
  }, [answer.text, open]);

  const folds = !says && (cut || answer.notesLeftOut);
  return (
    <section
      aria-label={t("bot.label")}
      data-testid="note-bot-answer"
      className="rounded-2xl border-2 border-line bg-surface-2/60 px-3 pt-2 pb-1.5"
    >
      {/* Own layout, not UserRow or UserByline: the words begin under the face, as in a quote; beside it a phone has room for a dozen letters a line. */}
      <p className="flex items-center gap-1.5">
        <UserFace user={answer.bot} besideName size="xs" />
        <UserName user={answer.bot} className="text-sm font-black" />
      </p>
      <div
        ref={words}
        aria-live="polite"
        className={cn(
          "mt-1 text-sm leading-6",
          says ? "h-18 overflow-hidden" : "break-words whitespace-pre-wrap",
          !says && (open ? "min-h-18" : "line-clamp-3 h-18"),
        )}
      >
        {says ? (
          <>
            <span className="block text-ink-soft">{t(says.line)}</span>
            {says.why && <span className="block text-xs leading-5">{t(says.why)}</span>}
          </>
        ) : (
          answer.text
        )}
      </div>
      {open && answer.notesLeftOut && (
        <p className="mt-1 text-xs text-ink-soft">{t("bot.leftOutLong")}</p>
      )}
      <p className="mt-0.5 flex h-6 items-center gap-2 text-xs">
        <span className="min-w-0 flex-1 truncate text-ink-soft">
          {!open && answer.notesLeftOut && t("bot.leftOut")}
        </span>
        {folds && (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
            className="shrink-0 font-black text-ink-soft hover:text-ink"
          >
            {t(open ? "bot.less" : "bot.more")}
          </button>
        )}
        {says?.why === "bot.why.notAllowed" && (
          <Link
            to="/settings/chat-ai"
            className="shrink-0 font-black text-brand underline-offset-2 hover:underline"
          >
            {t("bot.settings")}
          </Link>
        )}
      </p>
    </section>
  );
}
