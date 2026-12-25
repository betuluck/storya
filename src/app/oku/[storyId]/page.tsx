"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "../../components";
import { readerPages, defaultReaderPages } from "@/lib/reader-data";
import { createClient } from "@/lib/supabase/client";
import { AdSlot } from "../../ad-slot";

const storyTitles: Record<string, string> = {
  "sample-001": "Kayıp Pusula",
  "sample-002": "Son İstasyon",
};

export default function ReaderPage({
  params,
}: {
  params: Promise<{ storyId: string }>;
}) {
  const [storyId, setStoryId] = useState("sample-001");
  const [page, setPage] = useState(0);
  const [fontSize, setFontSize] = useState(19);
  const [theme, setTheme] = useState<"light" | "sepia" | "night">("light");
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState<Record<string, string[]>>({});
  const [saved, setSaved] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    params.then(({ storyId: id }) => setStoryId(id));
  }, [params]);
  const pages = useMemo(
    () => readerPages[storyId] ?? defaultReaderPages,
    [storyId],
  );
  const progress = Math.round(((page + 1) / pages.length) * 100);
  const pageId = pages[page]?.id ?? pages[0].id;

  useEffect(() => {
    const saved = localStorage.getItem(`storya-progress-${storyId}`);
    if (saved) {
      const restoredPage = Math.min(Number(saved), pages.length - 1);
      window.setTimeout(() => setPage(restoredPage), 0);
    }
  }, [storyId, pages.length]);

  useEffect(() => {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        storyId,
      )
    )
      return;
    const loadSaved = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("library")
        .select("story_id")
        .eq("profile_id", user.id)
        .eq("story_id", storyId)
        .maybeSingle();
      setSaved(Boolean(data));
    };
    void loadSaved();
  }, [storyId]);
  useEffect(() => {
    localStorage.setItem(`storya-progress-${storyId}`, String(page));
  }, [storyId, page]);
  useEffect(() => {
    if ("serviceWorker" in navigator)
      navigator.serviceWorker.ready
        .then((r) =>
          r.active?.postMessage({
            type: "CACHE_STARTED_STORY",
            url: `/oku/${storyId}`,
          }),
        )
        .catch(() => undefined);
    const key = `storya-offline-progress-${storyId}`;
    const queued = JSON.parse(localStorage.getItem(key) ?? "[]") as number[];
    if (!queued.includes(page))
      localStorage.setItem(key, JSON.stringify([...queued, page]));
  }, [storyId, page]);
  useEffect(() => {
    const key = `storya-offline-progress-${storyId}`;
    const sync = async () => {
      if (
        !navigator.onLine ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
          storyId,
        )
      )
        return;
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const queued = JSON.parse(localStorage.getItem(key) ?? "[]") as number[];
      if (!queued.length) return;
      const progressPercent = Math.round(
        ((Math.max(...queued) + 1) / pages.length) * 100,
      );
      const { data: current } = await supabase
        .from("reading_progress")
        .select("id, progress_percent")
        .eq("profile_id", user.id)
        .eq("story_id", storyId)
        .is("page_id", null)
        .maybeSingle();
      if (current && current.progress_percent >= progressPercent) {
        localStorage.removeItem(key);
        return;
      }
      const payload = {
        profile_id: user.id,
        story_id: storyId,
        page_id: null,
        progress_percent: progressPercent,
        updated_at: new Date().toISOString(),
      };
      const result = current
        ? await supabase
            .from("reading_progress")
            .update(payload)
            .eq("id", current.id)
        : await supabase.from("reading_progress").insert(payload);
      if (!result.error) localStorage.removeItem(key);
    };
    void sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [storyId, pages.length]);

  function submitComment() {
    const body = comment.trim();
    if (!body) return;
    setComments((current) => ({
      ...current,
      [pageId]: [...(current[pageId] ?? []), body],
    }));
    setComment("");
  }

  async function toggleSaved() {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        storyId,
      )
    ) {
      setSaveMessage("Yalnızca yayınlanmış hikâyeler kaydedilebilir.");
      return;
    }
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setSaveMessage("Kaydetmek için giriş yapmalısın.");
      return;
    }
    const result = saved
      ? await supabase
          .from("library")
          .delete()
          .eq("profile_id", user.id)
          .eq("story_id", storyId)
      : await supabase
          .from("library")
          .insert({ profile_id: user.id, story_id: storyId });
    if (result.error) {
      setSaveMessage("Hikâye kaydedilemedi.");
      return;
    }
    setSaved(!saved);
    setSaveMessage(
      !saved ? "Kütüphaneye kaydedildi." : "Kütüphaneden çıkarıldı.",
    );
  }

  return (
    <AppShell title="Okuma">
      <main className={`reader reader-${theme}`}>
        <div className="reader-toolbar">
          <Link href="/" className="button button-secondary">
            ← Geri
          </Link>
          <label>
            Yazı{" "}
            <button
              type="button"
              onClick={() => setFontSize(Math.max(16, fontSize - 1))}
            >
              A−
            </button>
            <button
              type="button"
              onClick={() => setFontSize(Math.min(26, fontSize + 1))}
            >
              A+
            </button>
          </label>
          <button
            className="button button-secondary"
            type="button"
            onClick={toggleSaved}
          >
            {saved ? "Kütüphaneden çıkar" : "Kütüphaneye kaydet"}
          </button>
          {saveMessage && <span role="status">{saveMessage}</span>}
          <label>
            Tema{" "}
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as typeof theme)}
            >
              <option value="light">Açık</option>
              <option value="sepia">Sepya</option>
              <option value="night">Gece</option>
            </select>
          </label>
        </div>
        <article className="reader-page" style={{ fontSize }}>
          <span className="eyebrow">{storyTitles[storyId] ?? "Hikâye"}</span>
          <h1>{pages[page].title}</h1>
          <p>{pages[page].content}</p>
          <div className="reader-navigation">
            <button
              className="button button-secondary"
              disabled={page === 0}
              onClick={() => setPage(page - 1)}
            >
              Önceki
            </button>
            <span>
              Sayfa {page + 1} / {pages.length} · %{progress}
            </span>
            <button
              className="button button-primary"
              disabled={page === pages.length - 1}
              onClick={() => setPage(page + 1)}
            >
              Sonraki
            </button>
          </div>
        </article>
        {(page + 1) % 2 === 0 && page < pages.length - 1 && (
          <AdSlot storyId={storyId} page={page + 1} />
        )}
        <section className="comments" aria-labelledby="comments-title">
          <h2 id="comments-title">Bu sayfaya yorumlar</h2>
          {(comments[pageId] ?? []).map((item, index) => (
            <p className="comment" key={`${pageId}-${index}`}>
              {item}
            </p>
          ))}
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Bu sayfa hakkında ne düşünüyorsun?"
            maxLength={2000}
          />
          <div>
            <button className="button button-primary" onClick={submitComment}>
              Yorum gönder
            </button>
            <button
              className="button button-secondary"
              onClick={() =>
                alert("Bildirim alındı. İnceleme kuyruğuna eklenecek.")
              }
            >
              Uygunsuz içeriği bildir
            </button>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
