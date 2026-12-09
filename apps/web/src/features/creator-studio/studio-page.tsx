import type { ComponentProps } from "react";
import { Page } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";

/**
 * A page of つくる, the creator studio: one frame for every kind of thing
 * made (videos, shorts, live, stamps, emoji), with the section switcher
 * between them (`SUB_PAGES.create` of `@tokuly/core/navigation`).
 */
export function StudioPage({
  children,
  ...props
}: Omit<ComponentProps<typeof Page>, "wide" | "title" | "back" | "section">) {
  const { t } = useTranslation("common");
  return (
    <Page {...props} title={t("nav.create")} section="create" wide>
      {children}
    </Page>
  );
}
