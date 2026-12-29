/** The errors of the web and the app itself, for whoever runs the server: what a report carries and when one is sent. */
export { CLIENT_ERRORS_KEY, type ClientErrorKind } from "./kinds";
export {
  CLIENT_ERROR_KIND,
  type ClientErrorContext,
  type ClientErrorReport,
  type ClientErrorReporter,
  clientErrorReport,
  createClientErrorReporter,
} from "./report";
export { scrubMessage, scrubName, scrubOs, scrubStack } from "./scrub";
