import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";
import SignOutButton from "./sign-out-button";
export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <AppShell title="Profil">
      <PageIntro
        description="Hesap tercihlerini ve okuma geçmişini yönet."
        eyebrow="Profil"
        title="Merhaba"
      />
      <div className="panel">
        <h2>Hesap</h2>
        <dl className="details">
          <div>
            <dt>Kullanıcı</dt>
            <dd>{user?.email ?? "Misafir"}</dd>
          </div>
          <div>
            <dt>Durum</dt>
            <dd>{user ? "Doğrulanmış oturum" : "Oturum açılmadı"}</dd>
          </div>
        </dl>
        {user ? (
          <SignOutButton />
        ) : (
          <a className="button button-primary" href="/auth">
            Giriş yap / Kayıt ol
          </a>
        )}
      </div>
    </AppShell>
  );
}
