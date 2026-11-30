import { useEffect } from "react";

export const DEFAULT_TITLE = "CaterFlow | Catering Booking and Management";

/** Sets the browser tab title: "<title> | CaterFlow", or the default title when none is given. */
export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | CaterFlow` : DEFAULT_TITLE;
  }, [title]);
}
