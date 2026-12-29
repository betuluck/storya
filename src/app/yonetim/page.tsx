import { redirect } from "next/navigation";
import { AppShell, PageIntro } from "../components";
import { createClient } from "../../lib/supabase/server";
import ModerationClient, { type ReviewItem } from "./moderation-client";

export type PublishedStory = {
  id: string;
  title: string;
  summary: string | null;
};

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
    .select(
      "id, story_id, ai_status, ai_result, stories(title, summary, chapters(title, position, pages(content, position)))",
    )
    .is("human_decision", null)
    .order("created_at", { ascending: true });
  const items: ReviewItem[] = (data ?? []).map((row) => {
    const story = Array.isArray(row.stories) ? row.stories[0] : row.stories;
    const chapters = (story?.chapters ?? []) as {
      title: string;
      position: number;
      pages?: { content: string; position: number }[];
    }[];
    const content = chapters
      .sort((a, b) => a.position - b.position)
      .map(
        (chapter) =>
          `## ${chapter.title}\n${(chapter.pages ?? [])
            .sort((a, b) => a.position - b.position)
            .map((page) => page.content)
            .join("\n\n")}`,
      )
      .join("\n\n");
    return {
      id: row.id,
      storyId: row.story_id,
      title: story?.title ?? "Başlıksız hikâye",
      summary: story?.summary ?? "",
      aiStatus: row.ai_status,
      aiResult: row.ai_result ?? {},
      content,
    };
  });
  const { data: published } = await supabase
    .from("stories")
    .select("id, title, summary")
    .eq("status", "published")
    .order("updated_at", { ascending: false });
  return (
    <AppShell title="Yönetim">
      <PageIntro
        eyebrow="İçerik denetimi"
        title="İnceleme kuyruğu"
        description="AI yalnızca ön kontrol önerisi üretir; yayın kararı insan incelemesine bağlıdır."
      />
      <ModerationClient
        initialItems={items}
        initialPublished={(published ?? []) as PublishedStory[]}
      />
      <div className="review-actions">
        <a className="button button-secondary" href="/yonetim/yayinevleri">
          Yayınevi başvuruları
        </a>
        <a className="button button-secondary" href="/yonetim/kullanicilar">
          Kullanıcı ve roller
        </a>
        <a className="button button-secondary" href="/yonetim/telif">
          Telif şikâyetleri
        </a>
      </div>
    </AppShell>
  );
}
