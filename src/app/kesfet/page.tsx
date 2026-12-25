import { AppShell, PageIntro } from "../components";
import { sampleStories } from "@/lib/sample-data";
import { ExploreClient } from "./explore-client";

export default function ExplorePage() {
  return (
    <AppShell title="Keşfet">
      <PageIntro
        description="Yeni türler ve sesler arasında dolaş."
        eyebrow="Keşfet"
        title="Sana özel seçimler"
      />
      <ExploreClient stories={sampleStories} />
    </AppShell>
  );
}
