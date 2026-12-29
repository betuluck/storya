"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "../../components";
import { readerPages, defaultReaderPages } from "@/lib/reader-data";
import { createClient } from "@/lib/supabase/client";
import { AdSlot } from "../../ad-slot";
import CopyrightComplaintForm from "./copyright-complaint-form";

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
  const [pages, setPages] = useState(
    readerPages["sample-001"] ?? defaultReaderPages,
  );
  const [storyTitle, setStoryTitle] = useState("Hikâye");
  const [loadMessage, setLoadMessage] = useState("");
  const [canManageStory, setCanManageStory] = useState(false);
  const [newChapterOpen, setNewChapterOpen] = useState(false);
  const [newChapterTitle, setNewChapterTitle] = useState("");
  const [newChapterContent, setNewChapterContent] = useState("");
  const [newChapterMessage, setNewChapterMessage] = useState("");

  useEffect(() => {
    params.then(({ storyId: id }) => setStoryId(id));
  }, [params]);
  useEffect(() => {
    const demoPages = readerPages[storyId] ?? defaultReaderPages;
    window.setTimeout(() => {
      setPages(demoPages);
      setStoryTitle(storyTitles[storyId] ?? "Hikâye");
      setLoadMessage("");
    }, 0);
    if (!/^[0-9a-f-]{36}$/i.test(storyId)) return;
    const loadStory = async () => {
      const supabase = createClient();
      const { data: story } = await supabase
        .from("stories")
        .select("title, author_profile_id")
        .eq("id", storyId)
        .eq("status", "published")
        .maybeSingle();
      const { data: chapters, error } = await supabase
        .from("chapters")
        .select("id, title, position, pages(id, content, position)")
        .eq("story_id", storyId)
        .eq("status", "published")
        .order("position");
      if (error || !story || !chapters?.length) {
        setLoadMessage("Bu hikâye bulunamadı veya henüz yayınlanmadı.");
        return;
      }
      const loadedPages = chapters.flatMap((chapter) => {
        const chapterPages =
          (chapter.pages as unknown as
            { id: string; content: string; position: number }[] | null) ?? [];
        return chapterPages
          .sort((a, b) => a.position - b.position)
          .map((item) => ({
            id: item.id,
            title: chapter.title,
            content: item.content,
            chapterId: chapter.id,
          }));
      });
      if (loadedPages.length) {
        setPages(loadedPages);
        setStoryTitle(story.title);
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setCanManageStory(Boolean(user && user.id === story.author_profile_id));
    };
    void loadStory();
  }, [storyId]);
  const currentPage = pages[page] ?? pages[0];
  const safePageIndex = currentPage ? pages.indexOf(currentPage) : 0;
  const progress = pages.length
    ? Math.round(((safePageIndex + 1) / pages.length) * 100)
    : 0;
  const pageId = currentPage?.id ?? "";

  useEffect(() => {
    const saved = localStorage.getItem(`storya-progress-${storyId}`);
    if (saved) {
      const parsedPage = Number(saved);
      const restoredPage = Number.isFinite(parsedPage)
        ? Math.max(0, Math.min(Math.trunc(parsedPage), pages.length - 1))
        : 0;
      window.setTimeout(() => setPage(restoredPage), 0);
    }
  }, [storyId, pages]);
  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(storyId)) return;
    const loadProgress = async () => {
      const {
        data: { user },
      } = await createClient().auth.getUser();
      if (!user) return;
      const { data } = await createClient()
        .from("reading_progress")
        .select("page_id, progress_percent")
        .eq("profile_id", user.id)
        .eq("story_id", storyId)
        .is("page_id", null)
        .maybeSingle();
      if (!data) return;
      const restored =
        Math.round((Number(data.progress_percent) / 100) * pages.length) - 1;
      setPage(Math.max(0, Math.min(restored, pages.length - 1)));
    };
    void loadProgress();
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
      let user;
      try {
        user = (await supabase.auth.getUser()).data.user;
      } catch {
        setSaveMessage(
          "Yorum servisine ulaşılamadı. İnternet bağlantını kontrol et.",
        );
        return;
      }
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
    if (!/^[0-9a-f-]{36}$/i.test(storyId)) return;
    const loadComments = async () => {
      const { data } = await createClient()
        .from("comments")
        .select("page_id, body")
        .eq("story_id", storyId)
        .eq("status", "published")
        .order("created_at", { ascending: true });
      const grouped: Record<string, string[]> = {};
      for (const item of data ?? []) {
        if (!item.page_id) continue;
        grouped[item.page_id] = [...(grouped[item.page_id] ?? []), item.body];
      }
      setComments(grouped);
    };
    void loadComments();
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
      let user;
      try {
        user = (await supabase.auth.getUser()).data.user;
      } catch {
        setSaveMessage(
          "Yorum servisine ulaşılamadı. İnternet bağlantını kontrol et.",
        );
        return;
      }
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
        chapter_id: pages[Math.max(...queued)]?.chapterId ?? null,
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
  }, [storyId, pages]);

  async function submitComment() {
    const body = comment.trim();
    if (!body) return;
    if (
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        storyId,
      )
    ) {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setSaveMessage("Yorum yapmak için giriş yapmalısın.");
        return;
      }
      if (!pageId) {
        setSaveMessage("Bu sayfa henüz yorum almaya hazır değil.");
        return;
      }
      const { error } = await supabase.from("comments").insert({
        story_id: storyId,
        page_id: pageId,
        profile_id: user.id,
        body,
        status: "published",
      });
      if (error) {
        setSaveMessage("Yorum gönderilemedi.");
        return;
      }
    }
    setComments((current) => ({
      ...current,
      [pageId]: [...(current[pageId] ?? []), body],
    }));
    setComment("");
    setSaveMessage("Yorum gönderildi.");
  }

  async function submitNewChapter() {
    const title = newChapterTitle.trim();
    const content = newChapterContent.trim();
    if (title.length < 2 || !content) {
      setNewChapterMessage("Bölüm başlığı ve metni gerekli.");
      return;
    }
    const { error } = await createClient().rpc(
      "add_chapter_to_published_story",
      {
        p_story_id: storyId,
        p_title: title,
        p_content: content,
      },
    );
    if (error) {
      setNewChapterMessage(`Gönderilemedi: ${error.message}`);
      return;
    }
    setNewChapterTitle("");
    setNewChapterContent("");
    setNewChapterMessage("Yeni bölüm incelemeye gönderildi.");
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
          <span className="eyebrow">{storyTitle}</span>
          <h1>{currentPage?.title ?? "Hikâye yükleniyor"}</h1>
          <p>
            {currentPage?.content ?? "Bu hikâyenin sayfası henüz yüklenemedi."}
          </p>
          <div className="reader-navigation">
            <button
              className="button button-secondary"
              disabled={safePageIndex === 0}
              onClick={() => setPage(Math.max(0, safePageIndex - 1))}
            >
              Önceki
            </button>
            <span>
              Sayfa {page + 1} / {pages.length} · %{progress}
            </span>
            <button
              className="button button-primary"
              disabled={!pages.length || safePageIndex === pages.length - 1}
              onClick={() =>
                setPage(Math.min(pages.length - 1, safePageIndex + 1))
              }
            >
              Sonraki
            </button>
          </div>
        </article>
        {loadMessage && (
          <p className="form-message" role="alert">
            {loadMessage}
          </p>
        )}
        {(page + 1) % 2 === 0 && page < pages.length - 1 && (
          <AdSlot storyId={storyId} page={page + 1} />
        )}
        {canManageStory && (
          <section
            className="panel new-chapter-panel"
            aria-labelledby="new-chapter-title"
          >
            <h2 id="new-chapter-title">Hikâyene devam et</h2>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => setNewChapterOpen((open) => !open)}
            >
              {newChapterOpen ? "Yeni bölüm alanını gizle" : "Yeni bölüm ekle"}
            </button>
            {newChapterOpen && (
              <div className="studio-form">
                <label>
                  Bölüm başlığı
                  <input
                    value={newChapterTitle}
                    onChange={(e) => setNewChapterTitle(e.target.value)}
                  />
                </label>
                <label>
                  Bölüm metni
                  <textarea
                    rows={8}
                    value={newChapterContent}
                    onChange={(e) => setNewChapterContent(e.target.value)}
                  />
                </label>
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => void submitNewChapter()}
                >
                  İncelemeye gönder
                </button>
                {newChapterMessage && (
                  <p className="form-message" role="status">
                    {newChapterMessage}
                  </p>
                )}
              </div>
            )}
          </section>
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
            <button
              className="button button-primary"
              type="button"
              onClick={() => void submitComment()}
            >
              Yorum gönder
            </button>
            <CopyrightComplaintForm storyId={storyId} />
          </div>
          {saveMessage && (
            <p className="form-message" role="status">
              {saveMessage}
            </p>
          )}
        </section>
      </main>
    </AppShell>
  );
}
