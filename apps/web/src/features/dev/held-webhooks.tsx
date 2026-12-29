import { Heading } from "#/components/ui/block";
import { useTranslation } from "#/lib/use-translation";
import { type dev, localized } from "./api";
import { WebhookStatusChip } from "./parts";

/**
 * Where an application or a token has what happens on the account sent, and what: on its card,
 * under what it may do. Only its maker changes it; it ends with the access. Nothing without one.
 */
export function HeldWebhooks({ webhooks }: { webhooks: dev.HeldWebhook[] }) {
  const { t, i18n } = useTranslation("connectedApps");
  if (webhooks.length === 0) return null;
  return (
    <section className="mt-3 rounded-2xl bg-surface-2 px-3.5 py-3">
      <Heading level={4}>{t("held.title")}</Heading>
      <ul className="mt-1.5 flex flex-col gap-2.5">
        {webhooks.map((webhook) => (
          <li key={webhook.id}>
            <p className="flex items-start justify-between gap-2">
              <span className="min-w-0 font-mono text-sm font-bold break-all">{webhook.host}</span>
              <WebhookStatusChip status={webhook.status} />
            </p>
            {webhook.eventTypes.length === 0 ? (
              <p className="text-xs text-ink-soft">{t("held.nothing")}</p>
            ) : (
              <details>
                <summary className="cursor-pointer text-sm font-bold text-brand">
                  {t("held.what", { count: webhook.eventTypes.length })}
                </summary>
                <ul className="mt-1 list-disc pl-5 text-sm leading-relaxed">
                  {webhook.eventTypes.map((event) => (
                    <li key={event.type}>{localized(event.description, i18n.language)}</li>
                  ))}
                </ul>
              </details>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
