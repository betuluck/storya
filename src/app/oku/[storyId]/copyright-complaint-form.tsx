"use client";
import { useState } from "react";
import { createClient } from "../../../lib/supabase/client";
export default function CopyrightComplaintForm({
  storyId,
}: {
  storyId: string;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const {
      data: { user },
    } = await createClient().auth.getUser();
    const { error } = await createClient().rpc("submit_copyright_complaint", {
      complaint_story_id: storyId,
      complaint_email: String(f.get("email") ?? "").toLowerCase(),
      complaint_reason: f.get("reason"),
      complaint_evidence_url: f.get("evidence") || null,
    });
    setBusy(false);
    setMessage(
      error
        ? user
          ? "Bildirim gönderilemedi. Bilgileri kontrol edin."
          : "Bildirim için giriş yapmalısınız."
        : "Telif bildirimi gönderildi.",
    );
    if (!error) e.currentTarget.reset();
  }
  return (
    <>
      <button
        className="button button-secondary"
        onClick={() => setOpen(!open)}
      >
        Telif şikâyeti bildir
      </button>
      {open && (
        <form className="studio-form panel" onSubmit={submit}>
          <label htmlFor="complaint-email">İletişim e-postası</label>
          <input id="complaint-email" name="email" type="email" required />
          <label htmlFor="complaint-reason">Gerekçe</label>
          <textarea
            id="complaint-reason"
            name="reason"
            minLength={20}
            maxLength={4000}
            required
            rows={4}
          />
          <label htmlFor="complaint-evidence">
            Kanıt bağlantısı (isteğe bağlı)
          </label>
          <input id="complaint-evidence" name="evidence" type="url" />
          <button className="button button-primary" disabled={busy}>
            {busy ? "Gönderiliyor…" : "Bildirimi gönder"}
          </button>
          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
        </form>
      )}
    </>
  );
}
