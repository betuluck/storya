"use client";
import { useState } from "react";
import { createClient } from "../../../lib/supabase/client";
export default function ComplaintReviews({
  items,
}: {
  items: {
    id: string;
    status: string;
    reason: string;
    contact_email: string;
    story_title: string;
  }[];
}) {
  const [rows, setRows] = useState(items);
  const [note, setNote] = useState("");
  async function review(id: string, status: string) {
    const { error } = await createClient().rpc("review_copyright_complaint", {
      complaint_id: id,
      next_status: status,
      note,
    });
    if (!error) setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
    else setNote(error.message);
  }
  return (
    <section className="review-list">
      {rows.map((r) => (
        <article className="panel" key={r.id}>
          <span className="category">{r.status}</span>
          <h2>{r.story_title}</h2>
          <p>{r.reason}</p>
          <small>{r.contact_email}</small>
          <textarea
            aria-label="Çözüm notu"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
          />
          <div className="review-actions">
            <button
              className="button button-secondary"
              onClick={() => review(r.id, "investigating")}
            >
              İncelemede
            </button>
            <button
              className="button button-primary"
              onClick={() => review(r.id, "resolved")}
            >
              Çöz
            </button>
            <button
              className="button button-secondary"
              onClick={() => review(r.id, "dismissed")}
            >
              Reddet
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
