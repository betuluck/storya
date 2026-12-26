import { AppShell, PageIntro } from "../components";
import { getPublishedStories } from "@/lib/story-catalog";
import { ExploreClient } from "./explore-client";

export default async function ExplorePage() {
  const stories = await getPublishedStories();
  return (
    <AppShell title="Keşfet">
      <PageIntro
        description="Yeni türler ve sesler arasında dolaş."
        eyebrow="Keşfet"
        title="Sana özel seçimler"
      />
      <ExploreClient stories={stories} />
    </AppShell>
  );
}
