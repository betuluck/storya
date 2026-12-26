import { redirect } from "next/navigation";
import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";
import ModerationClient, { type ReviewItem } from "./moderation-client";

export default async function ModerationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth?next=/yonetim");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/");
  const { data } = await supabase
    .from("content_reviews")
    .select("id, story_id, ai_status, ai_result, stories(title, summary)")
    .is("human_decision", null)
    .order("created_at", { ascending: true });
  const items: ReviewItem[] = (data ?? []).map((row) => {
    const story = Array.isArray(row.stories) ? row.stories[0] : row.stories;
    return {
      id: row.id,
      storyId: row.story_id,
      title: story?.title ?? "Başlıksız hikâye",
      summary: story?.summary ?? "",
      aiStatus: row.ai_status,
      aiResult: row.ai_result ?? {},
    };
  });
  return (
    <AppShell title="Yönetim">
      <PageIntro
        eyebrow="İçerik denetimi"
        title="İnceleme kuyruğu"
        description="AI yalnızca ön kontrol önerisi üretir; yayın kararı insan incelemesine bağlıdır."
      />
      <ModerationClient initialItems={items} />
      <div className="review-actions">
        <a className="button button-secondary" href="/yonetim/yayinevleri">Yayınevi başvuruları</a>
        <a className="button button-secondary" href="/yonetim/kullanicilar">Kullanıcı ve roller</a>
        <a className="button button-secondary" href="/yonetim/telif">Telif şikâyetleri</a>
      </div>
    </AppShell>
  );
}
