"use client";
import { useMemo, useState } from "react";
import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/client";
const KEY = "storya-studio-draft";
const categories = ["Fantastik", "Bilim Kurgu", "Romantik", "Gizem", "Macera"];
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
export default function StudioPage() {
  const [draft, setDraft] = useState<Draft>(() => {
      if (typeof window === "undefined") return empty;
      const saved = window.localStorage.getItem(KEY);
      if (!saved) return empty;
      try {
        return { ...empty, ...JSON.parse(saved) };
      } catch {
        window.localStorage.removeItem(KEY);
        return empty;
      }
    }),
    [status, setStatus] = useState(() =>
      typeof window !== "undefined" && window.localStorage.getItem(KEY)
        ? "Kayıtlı taslak yüklendi"
        : "Henüz kaydedilmedi",
    ),
    [preview, setPreview] = useState(false),
    [submission, setSubmission] = useState("Taslak · gizli"),
    [submitting, setSubmitting] = useState(false),
    [errors, setErrors] = useState<string[]>([]);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const pages = useMemo(
    () => Math.max(1, Math.ceil(words(draft.content) / 250)),
    [draft.content],
  );
  const update = (field: keyof Draft, value: string) =>
    setDraft((d) => ({ ...d, [field]: value }));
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
    if (words(draft.content) > 2500)
      e.push("Bölüm 10 sayfa / 2500 kelime sınırını aşamaz.");
    setErrors(e);
    return !e.length;
  };
  const save = () => {
    if (!validate()) {
      setStatus("Eksik alanlar var");
      return;
    }
    window.localStorage.setItem(KEY, JSON.stringify(draft));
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
      const path = `${user.id}/${crypto.randomUUID()}-${coverFile.name.replace(/[^a-zA-Z0-9._-]/g, "-")}`;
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
    const { data: story, error: storyError } = await supabase
      .from("stories")
      .insert({
        author_profile_id: user.id,
        title: draft.title.trim(),
        slug,
        summary: draft.summary.trim() || null,
        cover_url: coverUrl,
        status: "draft",
      })
      .select("id")
      .single();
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
    const { data: chapter, error: chapterError } = await supabase
      .from("chapters")
      .insert({
        story_id: story.id,
        title: draft.chapterTitle.trim(),
        position: 1,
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
    const { error: pagesError } = await supabase.from("pages").insert(
      chunks.map((content, index) => ({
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
    const { error: rightsError } = await supabase.from("story_rights").insert({
      story_id: story.id,
      declaration_type: draft.declarationType,
      rights_holder: draft.rightsHolder.trim(),
      declaration_text: draft.declarationText.trim(),
      declared_by: user.id,
    });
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
    setSubmission("İnceleme bekliyor");
    setStatus("Gönderildi · insan incelemesi bekleniyor");
    setSubmitting(false);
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
              Telif beyanı
              <textarea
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
                onChange={(e) => update("chapterTitle", e.target.value)}
              />
            </label>
            <label>
              Metin
              <textarea
                className="chapter-editor"
                value={draft.content}
                onChange={(e) => update("content", e.target.value)}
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
