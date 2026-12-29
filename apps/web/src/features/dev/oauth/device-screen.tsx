import { useQuery } from "@tanstack/react-query";
import { errorReason } from "@tokuly/api";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { FormError, useAppForm } from "#/components/ui/form";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { errorMessage, useErrorWords } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { authorizationClient } from "../api";
import { AnswerButtons, ConsentDetails, OAuthPage } from "./parts";

/**
 * `/oauth/device`: the device flow (RFC 8628). A program without a browser
 * shows a code; here the person types it, sees which application is asking
 * and for what, and lets it in or turns it away.
 *
 * A code in the address (`?user_code=`) only fills the field. Looking it up
 * and approving are both things the person presses a button for: this is
 * the flow phishing uses, so the page asks them to compare the code with
 * the one on their own device first.
 */
export function DeviceScreen() {
  const { t } = useTranslation("dev");
  // Read from the address itself: the router would turn a code of digits into a number.
  const [userCode] = useState(() => new URLSearchParams(window.location.search).get("user_code"));
  const [code, setCode] = useState<string>();
  const returnTo = userCode
    ? `/oauth/device?user_code=${encodeURIComponent(userCode)}`
    : "/oauth/device";
  const form = useAppForm({
    defaultValues: { code: userCode ?? "" },
    onSubmit: ({ value }) => setCode(value.code.trim()),
  });
  return (
    <OAuthPage title={t("oauth.device.title")} returnTo={returnTo}>
      {code ? (
        <DeviceRequest key={code} code={code} onOtherCode={() => setCode(undefined)} />
      ) : (
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <p className="text-sm leading-relaxed text-ink-soft">{t("oauth.device.lead")}</p>
            <form.AppField name="code">
              {(field) => (
                <field.TextField
                  input={(text) => text.toUpperCase()}
                  label={t("oauth.device.code")}
                  placeholder="ABCD-EFGH"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={16}
                />
              )}
            </form.AppField>
            <form.Subscribe selector={(state) => state.values.code.trim() === ""}>
              {(empty) => (
                <form.SubmitButton size="lg" block disabled={empty}>
                  {t("oauth.device.check")}
                </form.SubmitButton>
              )}
            </form.Subscribe>
          </form.Form>
        </form.AppForm>
      )}
    </OAuthPage>
  );
}

function DeviceRequest({ code, onOtherCode }: { code: string; onOtherCode(): void }) {
  const { t } = useTranslation("dev");
  const errorWords = useErrorWords();
  const [busy, setBusy] = useState<"approve" | "deny" | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [answered, setAnswered] = useState<"approved" | "denied" | null>(null);

  const consent = useQuery({
    queryKey: ["dev", "device-consent", code],
    queryFn: async () => (await authorizationClient().getDeviceConsent({ userCode: code })).consent,
    retry: false,
    gcTime: 0,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const answer = async (choice: "approve" | "deny") => {
    setBusy(choice);
    setProblem(null);
    try {
      if (choice === "approve") await authorizationClient().approveDevice({ userCode: code });
      else await authorizationClient().denyDevice({ userCode: code });
      setAnswered(choice === "approve" ? "approved" : "denied");
    } catch (error) {
      setProblem(errorMessage(error, { namespace: "dev" }));
    } finally {
      setBusy(null);
    }
  };

  const another = (
    <Button variant="secondary" onClick={onOtherCode}>
      {t("oauth.device.otherCode")}
    </Button>
  );
  if (answered === "approved")
    return (
      <EmptyState
        emoji="🎉"
        title={t("oauth.device.approved")}
        body={t("oauth.device.approvedBody")}
      />
    );
  if (answered === "denied")
    return (
      <EmptyState
        emoji="🙅"
        title={t("oauth.device.denied")}
        body={t("oauth.device.deniedBody")}
        action={another}
      />
    );
  // No such code: the way on is another one. Anything else (no connection) is tried again.
  if (errorReason(consent.error) === "DEVICE_CODE_INVALID")
    return (
      <EmptyState
        emoji="🤔"
        title={errorWords.message(consent.error, { namespace: "dev" })}
        body={t("oauth.device.invalidBody")}
        action={another}
      />
    );
  if (notRead(consent) || !consent.data)
    return (
      <NotRead
        query={consent}
        namespace="dev"
        gone={another}
        loading={<Skeleton className="h-72" />}
      />
    );

  return (
    <div className="flex flex-col gap-5">
      <Notice tone="warn">
        {t("oauth.device.compare")}
        <span className="mt-1 block font-mono text-lg tracking-widest">{code}</span>
      </Notice>
      <ConsentDetails consent={consent.data} />
      <FormError error={problem} />
      <AnswerButtons busy={busy} onAnswer={(choice) => void answer(choice)} />
    </div>
  );
}
