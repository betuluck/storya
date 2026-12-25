"use client";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";
export type ReviewItem = {
  id: string;
  storyId: string;
  title: string;
  summary: string;
  aiStatus: string;
  aiResult: Record<string, unknown>;
};
export default function ModerationClient({
  initialItems,
}: {
  initialItems: ReviewItem[];
}) {
  const [items, setItems] = useState(initialItems);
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
    </>
  );
}
