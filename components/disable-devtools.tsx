"use client";

import { useEffect } from "react";

/**
 * Global component to disable Right-Click Inspect and DevTools shortcuts
 * (F12, Ctrl+Shift+I/J/C, Cmd+Opt+I/J/C, Ctrl+U, Ctrl+S) across the application.
 */
export function DisableDevTools() {
  useEffect(() => {
    // Disable Context Menu (Right Click)
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // Disable Key Combinations for Inspect & DevTools
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e || !e.key) return;
      const isMac = typeof window !== "undefined" && window.navigator?.platform?.toUpperCase().includes("MAC");
      const ctrlOrCmd = isMac ? e.metaKey : e.ctrlKey;
      const key = e.key.toLowerCase();

      // Block F12
      if (e.key === "F12") {
        e.preventDefault();
        return;
      }

      // Block Ctrl+Shift+I / J / C (DevTools, Console, Inspect Element)
      if (ctrlOrCmd && e.shiftKey && ["i", "j", "c"].includes(key)) {
        e.preventDefault();
        return;
      }

      // Block Mac Cmd+Opt+I / J / C
      if (e.altKey && ctrlOrCmd && ["i", "j", "c"].includes(key)) {
        e.preventDefault();
        return;
      }

      // Block Ctrl+U / Cmd+U (View Source) & Ctrl+S / Cmd+S (Save Page)
      if (ctrlOrCmd && (key === "u" || key === "s")) {
        e.preventDefault();
        return;
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return null;
}
