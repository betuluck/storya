import Link from "next/link";
import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";

export default async function LibraryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <AppShell title="Kütüphane">
      <PageIntro
        description="Kaydettiğin ve devam ettiğin hikâyeler."
        eyebrow="Kütüphane"
        title="Okuma alanın"
      />
      {!user ? (
        <div className="empty-state" role="status">
          <strong>Kütüphaneni görmek için giriş yap</strong>
          <p>Kaydettiğin hikâyeler hesabına bağlıdır.</p>
          <Link className="button button-primary" href="/auth?next=/kutuphane">
            Giriş yap
          </Link>
        </div>
      ) : (
        <LibraryContent userId={user.id} />
      )}
    </AppShell>
  );
}

async function LibraryContent({ userId }: { userId: string }) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("library")
    .select(
      "saved_at, stories(id, title, summary, profiles:author_profile_id(display_name))",
    )
    .eq("profile_id", userId)
    .order("saved_at", { ascending: false });
  if (error)
    return (
      <p className="form-message" role="alert">
        Kütüphane yüklenemedi.
      </p>
    );
  if (!data?.length)
    return (
      <div className="empty-state" role="status">
        <strong>Henüz kayıtlı hikâye yok</strong>
        <p>Beğendiğin hikâyeleri buraya ekleyebilirsin.</p>
        <Link className="button button-primary" href="/kesfet">
          Keşfetmeye başla
        </Link>
      </div>
    );
  return (
    <div className="story-grid">
      {data.map((entry) => {
        const story = Array.isArray(entry.stories)
          ? entry.stories[0]
          : entry.stories;
        if (!story) return null;
        const profile = Array.isArray(story.profiles)
          ? story.profiles[0]
          : story.profiles;
        const author = (profile as { display_name?: string } | null)
          ?.display_name;
        return (
          <article className="story-card" key={story.id}>
            <div className="story-cover" aria-hidden="true">
              <span>{story.title.charAt(0)}</span>
            </div>
            <div className="story-card-body">
              <span className="category">Kaydedildi</span>
              <h2>{story.title}</h2>
              <p>{author ?? "Storya yazarı"}</p>
              <p>{story.summary ?? ""}</p>
              <Link
                className="button button-secondary"
                href={`/oku/${story.id}`}
              >
                Oku
              </Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
