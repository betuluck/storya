"use client";
import { useEffect, useMemo, useState } from "react";
import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/client";
import { BOOK_CATEGORIES } from "@/lib/categories";
const KEY = "storya-studio-draft";
const CLOUD_KEY = "storya-cloud-draft-id";
const categories = BOOK_CATEGORIES;
type Draft = {
  title: string;
  category: string;
  summary: string;
  chapterTitle: string;
  content: string;
  rightsHolder: string;
  declarationType: "original" | "licensed" | "public_domain" | "translation";
  declarationText: string;
};
type DraftSummary = {
  id: string;
  title: string;
  updated_at: string;
  status?: string;
};
type ChapterDraft = { title: string; content: string };
const splitPages = (text: string) => {
  const result: string[] = [];
  let current = "";
  for (const line of text.split(/(?<=\n)/)) {
    if (current && words(current + line) > 250) { result.push(current); current = line; }
    else current += line;
  }
  if (current) result.push(current);
  return result;
};
const empty: Draft = {
  title: "",
  category: "Fantastik",
  summary: "",
  chapterTitle: "Bölüm 1",
  content: "",
  rightsHolder: "",
  declarationType: "original",
  declarationText: "",
};
const words = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
const createUploadId = () =>
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
export default function StudioPage() {
  const [draft, setDraft] = useState<Draft>(empty);
  /*
   * localStorage is loaded after hydration so the server and client render
   * the same initial markup.
   */
  /*
      if (typeof window === "undefined") return empty;
      const saved = window.localStorage.getItem(KEY);
      if (!saved) return empty;
      try {
        return { ...empty, ...JSON.parse(saved) };
      } catch {
        window.localStorage.removeItem(KEY);
        return empty;
      }
    }),*/
  const [status, setStatus] = useState("Henüz kaydedilmedi");
  const [preview, setPreview] = useState(false);
  const [submission, setSubmission] = useState("Taslak · gizli");
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  /* [status, setStatus] = useState(() =>
      typeof window !== "undefined" && window.localStorage.getItem(KEY)
        ? "Kayıtlı taslak yüklendi"
        : "Henüz kaydedilmedi",
    ),
    [preview, setPreview] = useState(false),
    [submission, setSubmission] = useState("Taslak · gizli"),
    [submitting, setSubmitting] = useState(false),
    [errors, setErrors] = useState<string[]>([]); */
  const [drafts, setDrafts] = useState<DraftSummary[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPosition, setCoverPosition] = useState("50% 50%");
  const [chapterDrafts, setChapterDrafts] = useState<ChapterDraft[]>([
    { title: empty.chapterTitle, content: empty.content },
  ]);
  const [activeChapter, setActiveChapter] = useState(0);
  useEffect(() => {
    const task = window.setTimeout(() => {
      const saved = window.localStorage.getItem(KEY);
      if (saved) {
        try {
          const loaded = { ...empty, ...JSON.parse(saved) } as Draft;
          setDraft(loaded);
          setChapterDrafts([
            { title: loaded.chapterTitle, content: loaded.content },
          ]);
          setStatus("KayÄ±tlÄ± taslak yÃ¼klendi");
        } catch {
          window.localStorage.removeItem(KEY);
        }
      }
    }, 0);
    return () => window.clearTimeout(task);
  }, []);
  useEffect(() => {
    const loadDrafts = async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("stories")
        .select("id, title, updated_at, status")
        .eq("author_profile_id", user.id)
        .in("status", ["draft", "pending_review", "rejected", "published"])
        .order("updated_at", { ascending: false });
      setDrafts((data ?? []) as DraftSummary[]);
    };
    void loadDrafts();
  }, []);
  const openDraft = async (id: string) => {
    if (!id) return;
    const supabase = createClient();
    const { data: story } = await supabase
      .from("stories")
      .select("id, title, summary, cover_position")
      .eq("id", id)
      .maybeSingle();
    const { data: chapter } = await supabase
      .from("chapters")
      .select("id, title, pages(content, position)")
      .eq("story_id", id)
      .order("position");
    const { data: rights } = await supabase
      .from("story_rights")
      .select("rights_holder, declaration_type, declaration_text")
      .eq("story_id", id)
      .maybeSingle();
    if (!story) return;
    const loadedChapters = (chapter ?? []) as unknown as {
      title: string;
      position: number;
      pages: { content: string; position: number }[];
    }[];
    loadedChapters.sort((a, b) => a.position - b.position);
    const allChapterDrafts = loadedChapters.map((item) => ({ title: item.title, content: item.pages.sort((a,b) => a.position-b.position).map((p) => p.content).join("") }));
    const firstChapter = allChapterDrafts[0] ?? { title: empty.chapterTitle, content: "" };
    const loadedDraft = {
      ...empty,
      title: story.title,
      summary: story.summary ?? "",
      chapterTitle: firstChapter.title,
      content: firstChapter.content,
      rightsHolder: rights?.rights_holder ?? "",
      declarationType: rights?.declaration_type ?? "original",
      declarationText: rights?.declaration_text ?? "",
    };
    setDraft(loadedDraft);
    setCoverPosition(
      (story as { cover_position?: string }).cover_position ?? "50% 50%",
    );
    window.localStorage.setItem(KEY, JSON.stringify(loadedDraft));
    setChapterDrafts(allChapterDrafts.length ? allChapterDrafts : [firstChapter]);
    setActiveChapter(0);
    window.localStorage.setItem(CLOUD_KEY, id);
    setStatus("Taslak yüklendi");
  };
  const pages = useMemo(
    () => Math.max(1, Math.ceil(words(draft.content) / 250)),
    [draft.content],
  );
  const update = (field: keyof Draft, value: string) =>
    setDraft((d) => ({ ...d, [field]: value }));
  const updateChapter = (field: "title" | "content", value: string) => {
    setDraft((d) => ({
      ...d,
      chapterTitle: field === "title" ? value : d.chapterTitle,
      content: field === "content" ? value : d.content,
    }));
    setChapterDrafts((items) =>
      items.map((item, index) =>
        index === activeChapter ? { ...item, [field]: value } : item,
      ),
    );
  };
  const addChapter = () => {
    const next = { title: `Bölüm ${chapterDrafts.length + 1}`, content: "" };
    setChapterDrafts((items) => [...items, next]);
    setActiveChapter(chapterDrafts.length);
    setDraft((d) => ({
      ...d,
      chapterTitle: next.title,
      content: next.content,
    }));
  };
  const selectChapter = (index: number) => {
    const selected = chapterDrafts[index];
    setActiveChapter(index);
    setDraft((d) => ({
      ...d,
      chapterTitle: selected.title,
      content: selected.content,
    }));
  };
  const deleteChapter = async () => {
    if (chapterDrafts.length === 1) {
      setErrors(["En az bir bölüm bulunmalıdır."]);
      return;
    }
    if (!window.confirm("Bu bölümü silmek istediğine emin misin?")) return;
    const nextChapters = chapterDrafts.filter(
      (_, index) => index !== activeChapter,
    );
    const nextIndex = Math.max(
      0,
      Math.min(activeChapter, nextChapters.length - 1),
    );
    setChapterDrafts(nextChapters);
    setActiveChapter(nextIndex);
    setDraft((d) => ({
      ...d,
      chapterTitle: nextChapters[nextIndex].title,
      content: nextChapters[nextIndex].content,
    }));
  };
  const deleteDraft = async () => {
    const id = window.localStorage.getItem(CLOUD_KEY);
    if (
      !id ||
      !window.confirm("Bu taslağı ve bölümlerini silmek istediğine emin misin?")
    )
      return;
    const { error } = await createClient()
      .from("stories")
      .delete()
      .eq("id", id);
    if (error) {
      setErrors(["Taslak silinemedi. Lütfen tekrar dene."]);
      return;
    }
    window.localStorage.removeItem(CLOUD_KEY);
    window.localStorage.removeItem(KEY);
    setDraft(empty);
    setChapterDrafts([{ title: empty.chapterTitle, content: empty.content }]);
    setActiveChapter(0);
    setDrafts((items) => items.filter((item) => item.id !== id));
    setStatus("Taslak silindi");
    setSubmission("Taslak · gizli");
  };
  const validate = () => {
    const e: string[] = [];
    if (!draft.title.trim()) e.push("Hikâye başlığı gerekli.");
    if (!draft.chapterTitle.trim()) e.push("Bölüm başlığı gerekli.");
    if (!draft.rightsHolder.trim()) e.push("Telif sahibi gerekli.");
    if (draft.declarationText.trim().length < 20)
      e.push("Telif beyanı en az 20 karakter olmalı.");
    if (
      coverFile &&
      (!["image/jpeg", "image/png", "image/webp"].includes(coverFile.type) ||
        coverFile.size > 5 * 1024 * 1024)
    )
      e.push("Kapak yalnızca JPG, PNG veya WebP ve en fazla 5 MB olabilir.");
    chapterDrafts.forEach((chapter, index) => {
      if (words(chapter.content) > 2500)
        e.push(`Bölüm ${index + 1} 2500 kelime sınırını aşamaz.`);
    });
    if (false && words(draft.content) > 2500)
      e.push("Bölüm 10 sayfa / 2500 kelime sınırını aşamaz.");
    setErrors(e);
    return !e.length;
  };
  const save = async () => {
    if (!validate()) {
      setStatus("Eksik alanlar var");
      return;
    }
    window.localStorage.setItem(KEY, JSON.stringify(draft));
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const existingId = window.localStorage.getItem(CLOUD_KEY);
      const payload = chapterDrafts.map((chapter, chapterIndex) => ({
        title: chapter.title.trim(),
        position: chapterIndex + 1,
        pages: splitPages(chapter.content).map((content, index) => ({ content, position: index + 1 })),
      }));
      const { data: savedStory, error: saveError } = await supabase.rpc("save_story_draft", {
        p_story_id: existingId || null,
        p_title: draft.title.trim(),
        p_summary: draft.summary.trim(),
        p_cover_position: coverPosition,
        p_category: draft.category,
        p_chapters: payload,
        p_rights_holder: draft.rightsHolder.trim(),
        p_declaration_type: draft.declarationType,
        p_declaration_text: draft.declarationText.trim(),
      });
      if (saveError || !savedStory) {
        setStatus("Buluta kaydedilemedi");
        setErrors([saveError?.message ?? "Taslak kaydedilemedi."]);
        return;
      }
      window.localStorage.setItem(CLOUD_KEY, savedStory.id);
      setStatus("Buluta kaydedildi");
      return;
      /* Legacy row-by-row save retained below for reference during migration.
      const slug = `${
        draft.title
          .trim()
          .toLocaleLowerCase("tr-TR")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "hikaye"
      }-${Date.now()}`;
      const existingId = window.localStorage.getItem(CLOUD_KEY);
      const { data: story } = existingId
        ? await supabase
            .from("stories")
            .update({
              title: draft.title.trim(),
              summary: draft.summary.trim() || null,
              status: "draft",
            })
            .eq("id", existingId)
            .eq("author_profile_id", user.id)
            .select("id")
            .single()
        : await supabase
            .from("stories")
            .insert({
              author_profile_id: user.id,
              title: draft.title.trim(),
              slug,
              summary: draft.summary.trim() || null,
              status: "draft",
            })
            .select("id")
            .single();
      if (story) {
        // Replace the editable content tree instead of duplicating chapters on
        // every save. The story row remains stable so its library/review links
        // are not lost.
        if (existingId) {
          const { error: deleteError } = await supabase
            .from("chapters")
            .delete()
            .eq("story_id", story.id);
          if (deleteError) {
            setStatus("Bölümler güncellenemedi");
            setErrors([deleteError.message]);
            return;
          }
        }
        const chunks = draft.content.trim()
          ? draft.content
              .trim()
              .split(/\s+/)
              .reduce<string[]>((result, word) => {
                const last = result.at(-1);
                if (!last || last.split(/\s+/).length >= 250) result.push(word);
                else result[result.length - 1] = `${last} ${word}`;
                return result;
              }, [])
          : [];
        for (const [chapterIndex, chapterDraft] of chapterDrafts.entries()) {
          const chapterChunks =
            chapterIndex === activeChapter
              ? chunks
              : chapterDraft.content
                  .trim()
                  .split(/\s+/)
                  .reduce<string[]>((result, word) => {
                    const last = result.at(-1);
                    if (!last || last.split(/\s+/).length >= 250)
                      result.push(word);
                    else result[result.length - 1] = `${last} ${word}`;
                    return result;
                  }, []);
          const { data: chapter } = await supabase
            .from("chapters")
            .insert({
              story_id: story.id,
              title: chapterDraft.title.trim(),
              position: chapterIndex + 1,
              status: "draft",
            })
            .select("id")
            .single();
          if (chapter && chapterChunks.length)
            await supabase.from("pages").insert(
              chapterChunks.map((content, index) => ({
                chapter_id: chapter.id,
                position: index + 1,
                content,
                status: "draft",
              })),
            );
        }
        if (
          draft.rightsHolder.trim() &&
          draft.declarationText.trim().length >= 20
        )
          await supabase.from("story_rights").upsert(
            {
              story_id: story.id,
              declaration_type: draft.declarationType,
              rights_holder: draft.rightsHolder.trim(),
              declaration_text: draft.declarationText.trim(),
              declared_by: user.id,
            },
            { onConflict: "story_id" },
          );
        const { data: category } = await supabase
          .from("categories")
          .select("id")
          .eq("name", draft.category)
          .maybeSingle();
        if (category) {
          await supabase
            .from("story_categories")
            .delete()
            .eq("story_id", story.id);
          const { error: categoryError } = await supabase
            .from("story_categories")
            .insert({ story_id: story.id, category_id: category.id });
          if (categoryError) {
            setErrors(["Kategori kaydedilemedi. Lütfen tekrar dene."]);
          }
        }
        window.localStorage.setItem(CLOUD_KEY, story.id);
        setDrafts((items) => {
          const existing = items.filter((item) => item.id !== story.id);
          return [
            {
              id: story.id,
              title: draft.title.trim(),
              updated_at: new Date().toISOString(),
            },
            ...existing,
          ];
        });
        setStatus("Buluta kaydedildi");
        return;
      }
    }
      */
    }
    setStatus(
      `Kaydedildi · ${new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}`,
    );
  };
  const submit = async () => {
    if (!validate()) {
      setStatus("Gönderim için eksikleri tamamla");
      return;
    }
    if (pages > 10 || !draft.content.trim()) {
      setErrors(["Gönderim için en az bir sayfa içerik gerekli."]);
      return;
    }
    setSubmitting(true);
    setErrors([]);
    setStatus("Hesap ve yetki kontrol ediliyor…");
    const supabase = createClient();
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setStatus("Gönderim için giriş yapmalısın.");
        setErrors(["Oturum bulunamadı. Giriş yaptıktan sonra tekrar dene."]);
        setSubmitting(false);
        return;
      }
      const slug = `${
        draft.title
          .trim()
          .toLocaleLowerCase("tr-TR")
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "hikaye"
      }-${Date.now()}`;
      let coverUrl: string | null = null;
      if (coverFile) {
        const path = `${user.id}/${createUploadId()}-${coverFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
        const upload = await supabase.storage
          .from("story-covers")
          .upload(path, coverFile, {
            contentType: coverFile.type,
            upsert: false,
          });
        if (upload.error) {
          setErrors([`Kapak yüklenemedi: ${upload.error.message}`]);
          setSubmitting(false);
          return;
        }
        coverUrl = supabase.storage.from("story-covers").getPublicUrl(path)
          .data.publicUrl;
      }
      const existingId = window.localStorage.getItem(CLOUD_KEY);
      let storyResult = existingId
        ? await supabase
            .from("stories")
            .update({
              title: draft.title.trim(),
              summary: draft.summary.trim() || null,
              ...(coverUrl ? { cover_url: coverUrl } : {}),
              cover_position: coverPosition,
              status: "draft",
            })
            .eq("id", existingId)
            .eq("author_profile_id", user.id)
            .select("id")
            .maybeSingle()
        : await supabase
            .from("stories")
            .insert({
              author_profile_id: user.id,
              title: draft.title.trim(),
              slug,
              summary: draft.summary.trim() || null,
              cover_url: coverUrl,
              cover_position: coverPosition,
              status: "draft",
            })
            .select("id")
            .single();
      if (existingId && !storyResult.error && !storyResult.data) {
        window.localStorage.removeItem(CLOUD_KEY);
        storyResult = await supabase
          .from("stories")
          .insert({
            author_profile_id: user.id,
            title: draft.title.trim(),
            slug,
            summary: draft.summary.trim() || null,
            cover_url: coverUrl,
            cover_position: coverPosition,
            status: "draft",
          })
          .select("id")
          .single();
      }
      const story = storyResult.data;
      const storyError = storyResult.error;
      if (storyError || !story) {
        setStatus("Hikâye kaydedilemedi");
        setErrors([
          storyError?.code === "42501"
            ? "Bu hesap yazar yetkisine sahip değil."
            : (storyError?.message ?? "Bilinmeyen veritabanı hatası."),
        ]);
        setSubmitting(false);
        return;
      }
      const chunks = draft.content
        .trim()
        .split(/\s+/)
        .reduce<string[]>((result, word) => {
          const last = result.at(-1);
          if (!last || last.split(/\s+/).length >= 250) result.push(word);
          else result[result.length - 1] = `${last} ${word}`;
          return result;
        }, []);
      if (existingId && story?.id === existingId) {
        const { error: deleteError } = await supabase
          .from("chapters")
          .delete()
          .eq("story_id", existingId);
        if (deleteError) {
          setStatus("Eski bölümler güncellenemedi");
          setErrors([deleteError.message]);
          setSubmitting(false);
          return;
        }
      }
      for (const [chapterIndex, chapterDraft] of chapterDrafts.entries()) {
        const chapterChunks =
          chapterIndex === activeChapter
            ? chunks
            : chapterDraft.content
                .trim()
                .split(/\s+/)
                .reduce<string[]>((result, word) => {
                  const last = result.at(-1);
                  if (!last || last.split(/\s+/).length >= 250)
                    result.push(word);
                  else result[result.length - 1] = `${last} ${word}`;
                  return result;
                }, []);
        const { data: chapter, error: chapterError } = await supabase
          .from("chapters")
          .insert({
            story_id: story.id,
            title: chapterDraft.title.trim(),
            position: chapterIndex + 1,
            status: "draft",
          })
          .select("id")
          .single();
        if (chapterError || !chapter) {
          setStatus("Bölüm kaydedilemedi");
          setErrors([chapterError?.message ?? "Bölüm oluşturulamadı."]);
          setSubmitting(false);
          return;
        }
        if (chapterChunks.length) {
          const { error: pagesError } = await supabase.from("pages").insert(
            chapterChunks.map((content, index) => ({
              chapter_id: chapter.id,
              position: index + 1,
              content,
              status: "draft",
            })),
          );
          if (pagesError) {
            setStatus("Sayfalar kaydedilemedi");
            setErrors([pagesError.message]);
            setSubmitting(false);
            return;
          }
        }
      }
      const { error: rightsError } = await supabase.from("story_rights").upsert(
        {
          story_id: story.id,
          declaration_type: draft.declarationType,
          rights_holder: draft.rightsHolder.trim(),
          declaration_text: draft.declarationText.trim(),
          declared_by: user.id,
        },
        { onConflict: "story_id" },
      );
      if (rightsError) {
        setStatus("Telif kaydı oluşturulamadı");
        setErrors([rightsError.message]);
        setSubmitting(false);
        return;
      }
      const { error: submitError } = await supabase.rpc(
        "submit_story_for_review",
        { story_id: story.id },
      );
      if (submitError) {
        setStatus("İnceleme kuyruğuna eklenemedi");
        setErrors([submitError.message]);
        setSubmitting(false);
        return;
      }
      window.localStorage.removeItem(KEY);
      window.localStorage.removeItem(CLOUD_KEY);
      setSubmission("İnceleme bekliyor");
      setStatus("Gönderildi · insan incelemesi bekleniyor");
      setSubmitting(false);
    } catch (error) {
      setStatus("Gönderim sırasında hata oluştu");
      setErrors([
        error instanceof Error
          ? error.message
          : "Beklenmeyen bir hata oluştu. Lütfen tekrar dene.",
      ]);
      setSubmitting(false);
    }
  };
  return (
    <AppShell title="Stüdyo">
      <PageIntro
        description="Hikâyeni taslak olarak yaz, düzenle ve güvenle sakla."
        eyebrow="Yazar stüdyosu"
        title="Yaratıcılık alanın"
      />
      <div className="studio-toolbar">
        <span className="save-status" role="status">
          {status}
        </span>
        {drafts.length > 0 && (
          <label>
            Taslak seç
            <select
              defaultValue=""
              onChange={(e) => void openDraft(e.target.value)}
            >
              <option value="">Yeni hikâye</option>
              {drafts.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}{" "}
                  {item.status === "published"
                    ? "· yayınlandı"
                    : item.status === "pending_review"
                      ? "· incelemede"
                      : item.status === "rejected"
                        ? "· düzeltme gerekli"
                        : "· taslak"}
                </option>
              ))}
            </select>
          </label>
        )}
        {drafts.length > 0 && (
          <button
            className="button button-secondary"
            type="button"
            onClick={() => void deleteDraft()}
          >
            Taslağı sil
          </button>
        )}
        <div>
          <button
            className="button button-secondary"
            onClick={() => setPreview((v) => !v)}
            type="button"
          >
            {preview ? "Düzenlemeye dön" : "Önizle"}
          </button>
          <button
            className="button button-primary"
            onClick={save}
            type="button"
          >
            Taslağı kaydet
          </button>
        </div>
      </div>
      {preview ? (
        <article className="panel preview-panel">
          <span className="category">{draft.category}</span>
          <h2>{draft.title || "Başlıksız hikâye"}</h2>
          <p>{draft.summary || "Henüz bir özet eklenmedi."}</p>
          <hr />
          <h3>{draft.chapterTitle || "Başlıksız bölüm"}</h3>
          <p className="preview-content">
            {draft.content || "Henüz içerik eklenmedi."}
          </p>
        </article>
      ) : (
        <form
          className="studio-form"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <section className="panel">
            <div className="section-heading">
              <h2>Hikâye bilgileri</h2>
              <span className="save-status">{submission}</span>
            </div>
            <div className="form-grid">
              <label>
                Başlık
                <input
                  value={draft.title}
                  onChange={(e) => update("title", e.target.value)}
                  placeholder="Hikâyenin adı"
                />
              </label>
              <label>
                Kategori
                <select
                  value={draft.category}
                  onChange={(e) => update("category", e.target.value)}
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="filter-bar" aria-label="Bölüm seçimi">
              {chapterDrafts.map((chapter, index) => (
                <button
                  className={
                    index === activeChapter
                      ? "button button-primary"
                      : "button button-secondary"
                  }
                  key={`${chapter.title}-${index}`}
                  type="button"
                  onClick={() => selectChapter(index)}
                >
                  {chapter.title || `Bölüm ${index + 1}`}
                </button>
              ))}
              <button
                className="button button-secondary"
                type="button"
                onClick={addChapter}
              >
                + Yeni bölüm
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => void deleteChapter()}
              >
                Bölümü sil
              </button>
            </div>
            <label>
              Kısa özet
              <textarea
                value={draft.summary}
                onChange={(e) => update("summary", e.target.value)}
                maxLength={300}
                rows={3}
                placeholder="Okura hikâyen hakkında kısa bir ipucu ver"
              />
            </label>
            <div className="form-grid">
              <label>
                Telif sahibi
                <input
                  value={draft.rightsHolder}
                  onChange={(e) => update("rightsHolder", e.target.value)}
                  placeholder="Ad veya kuruluş"
                />
              </label>
              <label>
                Beyan türü
                <select
                  value={draft.declarationType}
                  onChange={(e) =>
                    update(
                      "declarationType",
                      e.target.value as Draft["declarationType"],
                    )
                  }
                >
                  <option value="original">Özgün eser</option>
                  <option value="licensed">Lisanslı</option>
                  <option value="public_domain">Kamu malı</option>
                  <option value="translation">Çeviri</option>
                </select>
              </label>
            </div>
            <label>
              Kapak dosyası
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              />
              <small>JPG, PNG veya WebP · en fazla 5 MB</small>
            </label>
            <label>
              <span>Kapak konumu</span>
              <select
                value={coverPosition}
                onChange={(e) => setCoverPosition(e.target.value)}
                aria-label="Kapakta gösterilecek bölge"
              >
                <option value="0% 0%">Sol üst</option>
                <option value="50% 0%">Üst orta</option>
                <option value="100% 0%">Sağ üst</option>
                <option value="0% 50%">Sol orta</option>
                <option value="50% 50%">Merkez</option>
                <option value="100% 50%">Sağ orta</option>
                <option value="0% 100%">Sol alt</option>
                <option value="50% 100%">Alt orta</option>
                <option value="100% 100%">Sağ alt</option>
              </select>
              <span>Telif beyanı</span>
              <textarea
                aria-label="Telif beyanı"
                value={draft.declarationText}
                onChange={(e) => update("declarationText", e.target.value)}
                minLength={20}
                maxLength={4000}
                rows={4}
                placeholder="Bu eserin telif haklarına sahip olduğunuzu veya kullanım izniniz olduğunu açıklayın."
              />
            </label>
          </section>
          <section className="panel submission-panel">
            <h2>Yayın akışı</h2>
            <p>
              Gönderimden sonra AI ön kontrolü çalışır; yayın kararı yönetici
              incelemesiyle verilir.
            </p>
            <button
              className="button button-primary"
              disabled={submitting}
              type="button"
              onClick={submit}
            >
              {submitting ? "Kaydediliyor…" : "İncelemeye gönder"}
            </button>
          </section>
          <section className="panel">
            <div className="section-heading">
              <h2>Bölüm editörü</h2>
              <span className="counter">
                Sayfa {pages}/10 · {words(draft.content)}/250 kelime
              </span>
            </div>
            <label>
              Bölüm başlığı
              <input
                value={draft.chapterTitle}
                onChange={(e) => updateChapter("title", e.target.value)}
              />
            </label>
            <label>
              Metin
              <textarea
                className="chapter-editor"
                value={draft.content}
                onChange={(e) => updateChapter("content", e.target.value)}
                rows={16}
                placeholder="Hikâyeni burada yazmaya başla..."
              />
            </label>
            <p
              className={
                words(draft.content) > 2500 ? "limit-warning" : "editor-hint"
              }
            >
              Bölüm sınırı: 10 sayfa, yaklaşık 2500 kelime. Şu an{" "}
              {words(draft.content)} kelime.
            </p>
          </section>
          {errors.length > 0 && (
            <div className="form-message" role="alert">
              <ul>
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
        </form>
      )}
    </AppShell>
  );
}
