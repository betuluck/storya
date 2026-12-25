"use client";
import { useEffect, useState } from "react";
export function OfflineStatus() {
  // Keep the server render and the client's first render identical. The
  // browser's actual connection state is read after hydration in the effect.
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const on = () => setOnline(true),
      off = () => setOnline(false);
    const initialStateUpdate = window.setTimeout(
      () => setOnline(navigator.onLine),
      0,
    );
    addEventListener("online", on);
    addEventListener("offline", off);
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    return () => {
      window.clearTimeout(initialStateUpdate);
      removeEventListener("online", on);
      removeEventListener("offline", off);
    };
  }, []);
  return (
    <div className="offline-status" role="status">
      {online
        ? "Çevrimiçi"
        : "Çevrimdışı · Kaydedilen hikâyeler kullanılabilir"}
    </div>
  );
}
