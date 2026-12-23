import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { LEGAL_DOCUMENTS, LEGAL_PATHS, type LegalDocumentName } from "#/lib/legal";
import { useTranslation } from "#/lib/use-translation";

/**
 * A document's name inside a form's sentence (`<Trans>` fills in the text): it opens in a tab of
 * its own, so what was typed stays.
 */
export function LegalLink({ name, children }: { name: LegalDocumentName; children?: ReactNode }) {
  return (
    <Link
      to={LEGAL_PATHS[name]}
      target="_blank"
      rel="noopener"
      className="font-bold underline underline-offset-4"
    >
      {children}
    </Link>
  );
}

/**
 * The links to the operator's documents (terms, privacy policy, community rules), as one quiet
 * line: under the forms of a visitor without an account, at the end of the settings, and under
 * each document for the other two.
 */
export function LegalLinks({
  className,
  except,
  newTab = false,
}: {
  className?: string;
  /** The document being read: its own link is left out. */
  except?: LegalDocumentName;
  /** For a form in progress: the document opens beside it, and what was typed stays. */
  newTab?: boolean;
}) {
  const { t } = useTranslation("legal");
  return (
    <nav
      aria-label={t("label")}
      className={cn(
        "flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm font-normal text-ink-soft",
        className,
      )}
    >
      {LEGAL_DOCUMENTS.filter((name) => name !== except).map((name) => (
        <Link
          key={name}
          to={LEGAL_PATHS[name]}
          {...(newTab ? { target: "_blank", rel: "noopener" } : {})}
          className="flex min-h-11 items-center underline underline-offset-4 hover:text-ink"
        >
          {t(`title.${name}`)}
        </Link>
      ))}
    </nav>
  );
}
