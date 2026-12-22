import type { DescService } from "@bufbuild/protobuf";
import type { Client } from "@connectrpc/connect";
import { engagement, plans } from "@tokuly/api";
import { toast } from "#/components/toast";
import { AccountChanged } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";

/**
 * Sends one request about a plan as the account in use when it was asked,
 * and hands back its answer — or its refusal — only while that account
 * still is (`null` otherwise: whoever took over sees nothing of it).
 */
export function asViewer<R>(
  request: (service: Client<typeof plans.PlanService>) => Promise<R>,
): Promise<R | null> {
  return asAccountInUse(plans.PlanService, request);
}

/** [`asViewer`] for a date poll. */
export function asPollViewer<R>(
  request: (service: Client<typeof plans.PollService>) => Promise<R>,
): Promise<R | null> {
  return asAccountInUse(plans.PollService, request);
}

/** [`asViewer`] for a countdown (`AnniversaryService` holds them). */
export function asCountdownViewer<R>(
  request: (service: Client<typeof plans.AnniversaryService>) => Promise<R>,
): Promise<R | null> {
  return asAccountInUse(plans.AnniversaryService, request);
}

/** [`asViewer`] for a ひま (`FreeService` holds them). */
export function asFreeViewer<R>(
  request: (service: Client<typeof plans.FreeService>) => Promise<R>,
): Promise<R | null> {
  return asAccountInUse(plans.FreeService, request);
}

/** [`asViewer`] for a comment on a plan (`CommentService` holds them). */
export function asCommenter<R>(
  request: (service: Client<typeof engagement.CommentService>) => Promise<R>,
): Promise<R | null> {
  return asAccountInUse(engagement.CommentService, request);
}

async function asAccountInUse<S extends DescService, R>(
  service: S,
  request: (client: Client<S>) => Promise<R>,
): Promise<R | null> {
  return (await asAccount((account) => request(account.api.service(service)))) ?? null;
}

/** The server's refusal in the app's words; nothing for work an account switch has overtaken. */
export function showPlanError(error: unknown): void {
  if (error instanceof AccountChanged) return;
  toast.error(errorMessage(error, { namespace: "plans" }));
}
