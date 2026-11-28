import { useEffect, useState } from "react";

const QUERY = "(max-width: 767px)";

/**
 * `null` until the media query has been measured, so a caller never renders the
 * desktop variant for a frame on a phone (which would swap components mid-open).
 */
export function useIsMobile() {
  const [isMobile, setIsMobile] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      setIsMobile(false);
      return;
    }
    const mql = window.matchMedia(QUERY);
    const onChange = () => setIsMobile(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}

export default useIsMobile;