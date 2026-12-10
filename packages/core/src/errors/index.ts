/** What to tell people when something failed: API reasons, refused uploads, the network and the device, in their language. */
export { AssetFailedError } from "./asset-error";
export {
  CLIENT_ERRORS_KEY,
  type ClientErrorContext,
  type ClientErrorKind,
  type ClientErrorReport,
  type ClientErrorReporter,
  clientErrorReport,
  createClientErrorReporter,
  scrubMessage,
  scrubStack,
} from "./client-report";
export { durationLimit, type ErrorMessageOptions, errorMessage, reasonText } from "./message";
export { LocalFileError, NetworkError, TransferError } from "./transfer-error";
