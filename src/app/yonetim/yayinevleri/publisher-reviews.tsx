"use client";
import { useState } from "react";
import { createClient } from "../../../lib/supabase/client";
type Item = {
  id: string;
  organization_name: string;
  slug: string;
  corporate_email: string;
  website_url: string | null;
  description: string | null;
  status: string;
  created_at: string;
};
export default function PublisherReviews({
  initialItems,
}: {
  initialItems: Item[];
}) {
  const [items, setItems] = useState(initialItems);
  const [note, setNote] = useState("");
  async function review(id: string, decision: "approved" | "rejected") {
    const { error } = await createClient().rpc("review_publisher_application", {
      application_id: id,
      decision,
      note,
    });
    if (error) {
      setNote(error.message);
      return;
    }
    setItems(items.filter((x) => x.id !== id));
  }
  return (
    <section className="review-list">
      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Bekleyen başvuru yok</h2>
        </div>
      ) : (
        items.map((item) => (
          <article className="panel" key={item.id}>
            <span className="category">{item.slug}</span>
            <h2>{item.organization_name}</h2>
            <p>{item.description}</p>
            <small>{item.corporate_email}</small>
            <label htmlFor={`note-${item.id}`}>Karar notu</label>
            <textarea
              id={`note-${item.id}`}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
            />
            <div className="review-actions">
              <button
                className="button button-primary"
                onClick={() => review(item.id, "approved")}
              >
                Onayla
              </button>
              <button
                className="button button-secondary"
                onClick={() => review(item.id, "rejected")}
              >
                Reddet
              </button>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
