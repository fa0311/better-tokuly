import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "#/components/ui/button";
import { Held } from "#/components/ui/held";
import { LoadFailed } from "#/components/ui/load-failed";
import { Logo } from "#/components/ui/logo";
import { EmptyState, Skeleton } from "#/components/ui/page";
// Straight from its file: the announcements' index brings their cards and editor with it.
import { Markdown } from "#/features/announcements/markdown-view";
import type { LegalDocumentName } from "#/lib/legal";
import { readFailed } from "#/lib/read-failed";
import { useTranslation } from "#/lib/use-translation";
import { WithWords } from "#/lib/words";
import { useLegalDocuments } from "./api";
import { LegalLinks } from "./legal-links";

/**
 * `/terms`, `/privacy`, `/rules`: one of the operator's documents, readable without an account.
 * The text is the operator's own Markdown, or their page elsewhere; a document nobody wrote yet
 * says so plainly instead of showing a text Tokuly made up.
 */
export function LegalScreen({ name }: { name: LegalDocumentName }) {
  const { t, i18n } = useTranslation("legal");
  const documents = useLegalDocuments(i18n.language);
  const document = documents.data?.[name];

  return (
    <WithWords>
      <main className="fills-down mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-4 py-8">
        <Link to="/" className="mb-6 flex justify-center">
          <Logo />
        </Link>
        <article className="sticker-lg rounded-[2rem] bg-surface p-6 sm:p-8">
          <h1 className="text-2xl leading-snug font-black">{t(`title.${name}`)}</h1>
          <div className="mt-5">
            {readFailed(documents) ? (
              <LoadFailed error={documents.error} retry={() => void documents.refetch()} />
            ) : !document ? (
              <Held>
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-5 w-5/6" />
                </div>
              </Held>
            ) : document.kind === "markdown" ? (
              <Markdown source={document.source} />
            ) : document.kind === "url" ? (
              <div className="flex flex-col items-start gap-4">
                <p className="leading-relaxed text-ink-soft">{t("elsewhere")}</p>
                <a href={document.url} rel="noopener noreferrer">
                  <Button icon={<ArrowUpRight className="size-4" />}>{t("open")}</Button>
                </a>
              </div>
            ) : (
              <EmptyState emoji="📝" title={t("missing")} body={t("missingBody")} />
            )}
          </div>
        </article>
        <LegalLinks className="mt-6" except={name} />
      </main>
    </WithWords>
  );
}
