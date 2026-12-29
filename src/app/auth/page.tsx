"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "../../lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const [signup, setSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const normalizedEmail = email.trim().toLowerCase();
      const result = signup
        ? await supabase.auth.signUp({
            email: normalizedEmail,
            password,
            options: {
              data: { display_name: name.trim() },
              emailRedirectTo: `${window.location.origin}/auth/callback${window.location.search}`,
            },
          })
        : await supabase.auth.signInWithPassword({
            email: normalizedEmail,
            password,
          });
      if (result.error) {
        setMessage(
          result.error.message === "Invalid login credentials"
            ? "E-posta veya parola hatalı."
            : result.error.message,
        );
        return;
      }
      if (signup && !result.data.session) {
        setMessage("Doğrulama bağlantısı e-posta adresinize gönderildi.");
        return;
      }
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next?.startsWith("/") ? next : "/profil");
      router.refresh();
    } catch {
      setMessage(
        "Giriş servisine ulaşılamadı. İnternet bağlantınızı ve Supabase ayarlarınızı kontrol edin.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="panel auth-card">
        <span className="eyebrow">Storya</span>
        <h1>{signup ? "Hesap oluştur" : "Tekrar hoş geldin"}</h1>
        <p>Okuma deneyimini kişiselleştir.</p>
        <form onSubmit={submit} className="auth-form">
          {signup && (
            <label>
              Görünen ad
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
          )}
          <label>
            E-posta
            <input
              autoComplete="email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label>
            Parola
            <input
              autoComplete={signup ? "new-password" : "current-password"}
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {message && (
            <p role="alert" className="form-message">
              {message}
            </p>
          )}
          <button className="button button-primary" disabled={busy}>
            {busy ? "Bekleyin…" : signup ? "Kayıt ol" : "Giriş yap"}
          </button>
        </form>
        <button
          className="text-button"
          onClick={() => {
            setSignup(!signup);
            setMessage("");
          }}
        >
          {signup
            ? "Zaten hesabın var mı? Giriş yap"
            : "Hesabın yok mu? Kayıt ol"}
        </button>
      </div>
    </main>
  );
}
