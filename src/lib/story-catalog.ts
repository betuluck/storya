import type { SampleStory } from "./sample-data";
import { sampleStories } from "./sample-data";
import { createClient } from "./supabase/server";

type CatalogRow = {
  id: string;
  title: string;
  cover_url: string | null;
  cover_position: string;
  updated_at: string;
  profiles: { display_name: string } | { display_name: string }[] | null;
  story_categories:
    { categories: { name: string } | { name: string }[] | null }[] | null;
};

export async function getPublishedStories(): Promise<SampleStory[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("stories")
    .select(
      "id, title, cover_url, cover_position, updated_at, profiles:author_profile_id(display_name), story_categories(categories(name))",
    )
    .eq("status", "published")
    .order("updated_at", { ascending: false });

  if (error || !data?.length) return [...sampleStories];

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data: progress } = user
    ? await supabase
        .from("reading_progress")
        .select("story_id, progress_percent")
        .eq("profile_id", user.id)
        .is("page_id", null)
    : { data: [] };
  const progressByStory = new Map(
    (progress ?? []).map((item) => [item.story_id, item.progress_percent]),
  );
  return (data as unknown as CatalogRow[]).map((story) => {
    const profile = Array.isArray(story.profiles)
      ? story.profiles[0]
      : story.profiles;
    const category = story.story_categories?.[0]?.categories;
    const categoryItem = Array.isArray(category) ? category[0] : category;
    return {
      id: story.id,
      title: story.title,
      author: profile?.display_name ?? "Storya yazarı",
      category: categoryItem?.name ?? "Genel",
      updatedAt: story.updated_at,
      coverUrl: story.cover_url,
      coverPosition: story.cover_position,
      progress: progressByStory.get(story.id),
    };
  });
}
