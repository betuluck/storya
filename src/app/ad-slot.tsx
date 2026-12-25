"use client";

import { useEffect, useState } from "react";
import { emitAdEvent, houseAdAdapter } from "@/lib/ads";

export function AdSlot({ storyId, page }: { storyId: string; page: number }) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    let cancelled = false;
    const request = { placement: "reader-between-pages", storyId, page };
    emitAdEvent("requested", request);
    void houseAdAdapter
      .request(request)
      .then((result) => {
        if (cancelled || result.status !== "filled") return;
        setLabel(result.label);
        setSecondsLeft(result.durationSeconds);
        emitAdEvent("loaded", request);
      })
      .catch(() => emitAdEvent("failed", request));
    return () => {
      cancelled = true;
    };
  }, [page, storyId]);

  useEffect(() => {
    if (secondsLeft === null) return;
    if (secondsLeft <= 0) {
      emitAdEvent("completed", {
        placement: "reader-between-pages",
        storyId,
        page,
      });
      return;
    }
    const timer = window.setTimeout(
      () => setSecondsLeft((value) => (value ?? 1) - 1),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [page, secondsLeft, storyId]);

  if (!label || secondsLeft === null || secondsLeft <= 0) return null;
  return (
    <aside className="ad-slot" aria-label="Reklam alanı">
      <div>
        <span className="eyebrow">Sponsorlu · {secondsLeft} sn</span>
        <p>{label}</p>
        <small>Bu alan okuma deneyimini kilitlemez.</small>
      </div>
    </aside>
  );
}
