import { followedUpload, sentState, UPLOAD_START } from "@tokuly/core/media";
import { useEffect, useRef, useState } from "react";

/**
 * One picture on its way, for the `UploadVeil` over its preview: `begin()` before it goes up gives
 * the options of its upload. Left with the screen, it goes on unless it is withheld.
 */
export function useUploadState() {
  const [state, setState] = useState(UPLOAD_START);
  const leave = useRef<() => void>(undefined);
  useEffect(() => () => leave.current?.(), []);
  return {
    state,
    begin() {
      const upload = followedUpload(setState);
      leave.current = upload.leave;
      return upload.options;
    },
    /** Nothing goes up: only the server works on it. */
    process: () => setState(sentState(1)),
  };
}
