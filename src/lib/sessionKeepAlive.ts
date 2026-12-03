import { useEffect } from "react";
import { useClerk } from "@clerk/react";

export function useSessionKeepAlive(intervalMs = 5 * 60 * 1000) {
  const clerk = useClerk();

  useEffect(() => {
    if (!clerk) return;

    const touch = async () => {
      try {
        const session = (clerk as any).session;
        if (session && typeof session.touch === "function") {
          await session.touch();
        }
      } catch {
        /* noop */
      }
    };

    touch();
    const id = setInterval(touch, intervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "visible") void touch();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [clerk, intervalMs]);
}
