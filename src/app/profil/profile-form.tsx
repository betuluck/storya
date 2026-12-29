"use client";

import { useState } from "react";
import { createClient } from "../../lib/supabase/client";

export default function ProfileForm({ initialName }: { initialName: string }) {
  const [name, setName] = useState(initialName);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const displayName = name.trim();
    if (displayName.length < 2 || displayName.length > 80) {
      setMessage("Görünen ad 2–80 karakter arasında olmalıdır.");
      return;
    }
    setBusy(true);
    const client = createClient();
    const {
      data: { user },
    } = await client.auth.getUser();
    const { error } = user
      ? await client
          .from("profiles")
          .update({ display_name: displayName })
          .eq("id", user.id)
      : { error: new Error("Oturum bulunamadı") };
    setBusy(false);
    setMessage(
      error
        ? "Profil güncellenemedi. Lütfen tekrar deneyin."
        : "Profil güncellendi.",
    );
  }

  return (
    <form className="studio-form" onSubmit={save}>
      <label htmlFor="display-name">Görünen ad</label>
      <input
        id="display-name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        maxLength={80}
        required
      />
      <button className="button button-primary" disabled={busy} type="submit">
        {busy ? "Kaydediliyor…" : "Profili kaydet"}
      </button>
      {message && (
        <p className="form-message" role="status">
          {message}
        </p>
      )}
    </form>
  );
}
