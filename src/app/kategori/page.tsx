import { AppShell, PageIntro } from "../components";
import { getPublishedStories } from "@/lib/story-catalog";
import { ExploreClient } from "../kesfet/explore-client";

export default async function CategoryPage() {
  const stories = await getPublishedStories();
  return (
    <AppShell title="Kategori">
      <PageIntro
        description="Bir tür seç, hikâyeleri keşfet."
        eyebrow="Kategori"
        title="Tüm kategoriler"
      />
      <ExploreClient
        stories={stories}
      />
    </AppShell>
  );
}
