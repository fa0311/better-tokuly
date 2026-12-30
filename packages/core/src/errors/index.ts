/** What to tell people when something failed: API reasons, refused uploads, the network and the device, in their language. */
export { AssetFailedError } from "./asset-error";
export {
  detailText,
  durationLimit,
  type ErrorMessageOptions,
  errorMessage,
  isNetworkFailure,
  reasonText,
} from "./message";
export { LocalFileError, NetworkError, TransferError } from "./transfer-error";
