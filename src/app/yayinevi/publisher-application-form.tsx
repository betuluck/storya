"use client";
import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function PublisherApplicationForm() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const {
      data: { user },
    } = await createClient().auth.getUser();
    if (!user) {
      setMessage("Başvuru için giriş yapmalısınız.");
      setBusy(false);
      return;
    }
    const { error } = await createClient()
      .from("publisher_applications")
      .insert({
        applicant_profile_id: user.id,
        organization_name: form.get("organization_name"),
        slug: form.get("slug"),
        corporate_email: String(
          form.get("corporate_email") ?? "",
        ).toLowerCase(),
        website_url: form.get("website_url") || null,
        description: form.get("description") || null,
      });
    setBusy(false);
    setMessage(
      error
        ? "Başvuru gönderilemedi. Bilgileri ve slug değerini kontrol edin."
        : "Başvuru gönderildi.",
    );
    if (!error) event.currentTarget.reset();
  }
  return (
    <form className="studio-form panel" onSubmit={submit}>
      <h2>Yeni başvuru</h2>
      <label htmlFor="organization_name">Kuruluş adı</label>
      <input
        id="organization_name"
        name="organization_name"
        minLength={2}
        maxLength={160}
        required
      />
      <label htmlFor="slug">Slug</label>
      <input
        id="slug"
        name="slug"
        pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
        required
      />
      <label htmlFor="corporate_email">Kurumsal e-posta</label>
      <input
        id="corporate_email"
        name="corporate_email"
        type="email"
        required
      />
      <label htmlFor="website_url">Web sitesi</label>
      <input id="website_url" name="website_url" type="url" />
      <label htmlFor="description">Açıklama</label>
      <textarea id="description" name="description" rows={4} />
      <button className="button button-primary" disabled={busy}>
        {busy ? "Gönderiliyor…" : "Başvuruyu gönder"}
      </button>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
