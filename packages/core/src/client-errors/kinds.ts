/** What every page needs before anything failed: apart from the rest, which loads with the first error. */
export type ClientErrorKind = "uncaught" | "unhandledRejection" | "render" | "nativeCrash";

/** Where the person's choice to send no reports is kept on the device (`"off"`). */
export const CLIENT_ERRORS_KEY = "tokuly.errorReports";
