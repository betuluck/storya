import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";
import PublisherApplicationForm from "./publisher-application-form";

export default async function PublisherPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const applications = user
    ? ((
        await supabase
          .from("publisher_applications")
          .select("id, organization_name, status, review_note, created_at")
          .eq("applicant_profile_id", user.id)
          .order("created_at", { ascending: false })
      ).data ?? [])
    : [];
  return (
    <AppShell title="Yayınevi">
      <PageIntro
        eyebrow="Yayınevi"
        title="Yayınevi başvurusu"
        description="Kuruluş bilgilerini gönder; yönetici incelemesinden sonra katalog özellikleri açılır."
      />
      {!user ? (
        <a className="button button-primary" href="/auth?next=/yayinevi">
          Giriş yap
        </a>
      ) : (
        <>
          <PublisherApplicationForm />
          <section className="review-list">
            {applications.map((item) => (
              <article className="panel" key={item.id}>
                <span className="category">{item.status}</span>
                <h2>{item.organization_name}</h2>
                {item.review_note && <p>{item.review_note}</p>}
              </article>
            ))}
          </section>
        </>
      )}
    </AppShell>
  );
}
