import { admin } from "@tokuly/api";
import type { ClientErrorKind, ClientErrorReport } from "@tokuly/core/errors";
import { api } from "#/lib/api";

/**
 * Sends one report (`#/lib/client-errors`, which loads this file with the first error): the
 * service is the staff API's, whose description of every staff call no page should wait for.
 */

const KIND: Record<ClientErrorKind, admin.ClientErrorKind> = {
  uncaught: admin.ClientErrorKind.UNCAUGHT,
  unhandledRejection: admin.ClientErrorKind.UNHANDLED_REJECTION,
  render: admin.ClientErrorKind.RENDER,
  nativeCrash: admin.ClientErrorKind.NATIVE_CRASH,
};

export function sendClientError(report: ClientErrorReport): Promise<unknown> {
  return api()
    .service(admin.ClientReportService)
    .reportClientError({
      ...report,
      kind: KIND[report.kind],
      platform:
        "__TAURI_INTERNALS__" in window ? admin.ClientPlatform.DESKTOP : admin.ClientPlatform.WEB,
    });
}
