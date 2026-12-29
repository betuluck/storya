import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";
import SignOutButton from "./sign-out-button";
import ProfileForm from "./profile-form";
export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };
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
          <>
            <ProfileForm
              initialName={
                profile?.display_name ??
                user.email?.split("@")[0] ??
                "Storya kullanıcısı"
              }
            />
            <SignOutButton />
          </>
        ) : (
          <a className="button button-primary" href="/auth">
            Giriş yap / Kayıt ol
          </a>
        )}
      </div>
    </AppShell>
  );
}
