"use client";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";
import type { PublishedStory } from "./page";
export type ReviewItem = {
  id: string;
  storyId: string;
  title: string;
  summary: string;
  aiStatus: string;
  aiResult: Record<string, unknown>;
  content: string;
};
export default function ModerationClient({
  initialItems,
  initialPublished,
}: {
  initialItems: ReviewItem[];
  initialPublished: PublishedStory[];
}) {
  const [items, setItems] = useState(initialItems);
  const [openContent, setOpenContent] = useState<string | null>(null);
  const [published, setPublished] = useState(initialPublished);
  const [notice, setNotice] = useState(
    `Kuyrukta ${initialItems.length} gönderi var.`,
  );
  const decide = async (
    item: ReviewItem,
    decision: "approved" | "rejected",
  ) => {
    const reason =
      decision === "rejected" ? window.prompt("Gerekçeli ret nedeni:") : null;
    if (decision === "rejected" && !reason?.trim()) return;
    const { error } = await createClient().rpc("review_story", {
      story_id: item.storyId,
      decision,
      reason,
    });
    if (error) {
      setNotice(`İşlem başarısız: ${error.message}`);
      return;
    }
    setItems((current) => current.filter((entry) => entry.id !== item.id));
    setNotice(
      decision === "approved"
        ? `“${item.title}” yayınlandı.`
        : `“${item.title}” reddedildi.`,
    );
  };
  const deletePublished = async (story: PublishedStory) => {
    if (
      !window.confirm(
        `“${story.title}” hikâyesini yayından kaldırıp silmek istiyor musun?`,
      )
    )
      return;
    const { error } = await createClient().rpc("delete_published_story", {
      p_story_id: story.id,
    });
    if (error) {
      setNotice(`Silme başarısız: ${error.message}`);
      return;
    }
    setPublished((current) => current.filter((item) => item.id !== story.id));
    setNotice(`“${story.title}” silindi.`);
  };
  return (
    <>
      <p className="form-message" role="status">
        {notice}
      </p>
      <section
        className="review-list"
        aria-label="İnceleme bekleyen gönderiler"
      >
        {items.length === 0 ? (
          <div className="empty-state">
            <h2>Kuyruk boş</h2>
            <p>Bekleyen gönderi bulunmuyor.</p>
          </div>
        ) : (
          items.map((item) => (
            <article className="panel review-card" key={item.id}>
              <div>
                <span className="category">
                  İnceleme bekliyor · AI: {item.aiStatus}
                </span>
                <h2>{item.title}</h2>
                <p>{item.summary}</p>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() =>
                    setOpenContent(openContent === item.id ? null : item.id)
                  }
                >
                  {openContent === item.id
                    ? "İçeriği gizle"
                    : "İçeriği görüntüle"}
                </button>
                {openContent === item.id && (
                  <pre className="review-content-preview">
                    {item.content || "Bu hikâyede henüz içerik yok."}
                  </pre>
                )}
              </div>
              <div className="review-actions">
                <button
                  className="button button-primary"
                  type="button"
                  onClick={() => decide(item, "approved")}
                >
                  Yayınla
                </button>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => decide(item, "rejected")}
                >
                  Gerekçeli reddet
                </button>
              </div>
            </article>
          ))
        )}
      </section>
      <section className="review-list" aria-label="Yayınlanan hikâyeler">
        <h2>Yayınlanan hikâyeler</h2>
        {published.length === 0 ? (
          <div className="empty-state">
            <p>Yayınlanmış hikâye bulunmuyor.</p>
          </div>
        ) : (
          published.map((story) => (
            <article className="panel review-card" key={story.id}>
              <div>
                <h2>{story.title}</h2>
                <p>{story.summary}</p>
              </div>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => void deletePublished(story)}
              >
                Yayından kaldır ve sil
              </button>
            </article>
          ))
        )}
      </section>
    </>
  );
}
