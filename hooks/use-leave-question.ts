import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Stops a click on a link of the site while `isOn`, so that the page can ask first. `leave` is set while the
 * question is open. Closing or reloading the tab gets the question of the browser.
 * shortcut: Back in the browser and the menu search don't ask, because Next.js can't stop them.
 * Look at it again when it can.
 */
export function useLeaveQuestion(isOn: boolean) {
  const router = useRouter();
  const [leave, setLeave] = useState<(() => void) | null>(null);

  useEffect(() => {
    if (!isOn) return;
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[href]");
      if (!link || link.target || link.origin !== location.origin) return;
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopPropagation();
      setLeave(() => () => router.push(link.pathname + link.search));
    };
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    // Before the link itself gets the click
    document.addEventListener("click", onClick, true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("beforeunload", onUnload);
    };
  }, [isOn, router]);

  return { leave, ask: (action: () => void) => setLeave(() => action), stay: () => setLeave(null) };
}
