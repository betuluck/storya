import { redirect } from "next/navigation";
import { AppShell, PageIntro } from "../../components";
import { createClient } from "../../../lib/supabase/server";
import ComplaintReviews from "./complaint-reviews";

export default async function CopyrightAdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=/yonetim/telif");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/");
  const { data: complaints } = await supabase
    .from("copyright_complaints")
    .select("id, contact_email, reason, status, created_at, stories(title)")
    .order("created_at", { ascending: false });
  return (
    <AppShell title="Telif kayıtları">
      <PageIntro
        eyebrow="Yönetim · katalog"
        title="Telif kayıtları"
        description="Şikâyetleri ve eserlerin telif denetim izini incele."
      />
      <ComplaintReviews
        items={(complaints ?? []).map((row) => {
          const story = Array.isArray(row.stories)
            ? row.stories[0]
            : row.stories;
          return {
            id: row.id,
            contact_email: row.contact_email,
            reason: row.reason,
            status: row.status,
            story_title: story?.title ?? "Bilinmeyen eser",
          };
        })}
      />
      {/*
        {(complaints ?? []).length === 0 ? (
          <div className="empty-state">
            <h2>Şikâyet yok</h2>
            <p>Henüz telif şikâyeti kaydı bulunmuyor.</p>
          </div>
        ) : (
          (complaints ?? []).map((row) => {
            const story = Array.isArray(row.stories)
              ? row.stories[0]
              : row.stories;
            return (
              <article className="panel" key={row.id}>
                <span className="category">{row.status}</span>
                <h2>{story?.title ?? "Bilinmeyen eser"}</h2>
                <p>{row.reason}</p>
                <small>
                  {row.contact_email} ·{" "}
                  {new Date(row.created_at).toLocaleString("tr-TR")}
                </small>
              </article>
            );
          })
        )}
      </section>*/}
    </AppShell>
  );
}
