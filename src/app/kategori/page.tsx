import { AppShell, PageIntro } from "../components";
import { sampleStories } from "@/lib/sample-data";
import { ExploreClient } from "../kesfet/explore-client";

export default function CategoryPage() {
  return (
    <AppShell title="Kategori">
      <PageIntro
        description="Bir tür seç, hikâyeleri keşfet."
        eyebrow="Kategori"
        title="Fantastik"
      />
      <ExploreClient
        stories={sampleStories.filter(
          (story) => story.category === "Fantastik",
        )}
      />
    </AppShell>
  );
}
