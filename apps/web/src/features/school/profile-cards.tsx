import { Link } from "@tanstack/react-router";
import type { common, identity } from "@tokuly/api";
import { localized } from "@tokuly/core/quest";
import { schoolLines } from "@tokuly/core/school";
import { useNameOf } from "#/components/identity";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { CheerButton } from "./study-social";

/**
 * The school lines of a profile: "勉強中" (with a cheer button for friends)
 * and the class the person is in or has next; an exam is a line of あと◯日
 * (`plans`). The server decides which of them the viewer may see; nothing is
 * drawn when it sent none.
 */
export function SchoolProfileCards({
  cards,
  user,
  isSelf,
}: {
  cards: identity.ProfileCard[];
  user: Pick<common.UserSummary, "id" | "displayName">;
  isSelf: boolean;
}) {
  const nameOf = useNameOf();
  const { i18n } = useTranslation("school");
  const lines = schoolLines(cards, isSelf);
  if (lines.length === 0) return null;
  return (
    <ul className="mt-5 flex flex-col gap-2">
      {lines.map(({ card, studying, emoji, leads }) => {
        const body = (
          <>
            <span className="text-2xl" aria-hidden>
              {emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-black opacity-70">
                {localized(card.title, i18n.language)}
              </span>
              <span className="block truncate font-black">
                {localized(card.text, i18n.language)}
              </span>
            </span>
          </>
        );
        return (
          <li
            key={card.kind}
            data-kind={card.kind}
            className={cn(
              "sticker-sm flex items-center gap-3 rounded-2xl px-4 py-2.5",
              studying ? "bg-brand-soft" : "bg-surface",
            )}
          >
            {leads ? (
              <Link to={card.path} className="flex min-w-0 flex-1 items-center gap-3">
                {body}
              </Link>
            ) : (
              <span className="flex min-w-0 flex-1 items-center gap-3">{body}</span>
            )}
            {studying && !isSelf && <CheerButton userId={user.id} name={nameOf({ user })} />}
          </li>
        );
      })}
    </ul>
  );
}
