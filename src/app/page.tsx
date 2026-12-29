import Link from "next/link";
import { AppShell, PageIntro, StoryCard } from "./components";
import { getPublishedStories } from "@/lib/story-catalog";

export default async function Home() {
  const stories = await getPublishedStories();
  const continueStory = stories.find(
    (story) => story.progress && story.progress > 0,
  );
  return (
    <AppShell title="Ana sayfa">
      <PageIntro
        description="Bir sonraki hikâyeni bul."
        eyebrow="Storya"
        title="İyi akşamlar"
      />
      <section className="continue-card" aria-labelledby="continue-title">
        <div>
          <span className="eyebrow">Kaldığın yer</span>
          <h2 id="continue-title">Kayıp Pusula</h2>
          <p>Son okuduğun sayfaya dön.</p>
        </div>
        <Link
          className="button button-primary"
          href={`/oku/${continueStory?.id ?? stories[0]?.id ?? "sample-001"}`}
        >
          Devam et
        </Link>
      </section>
      <section aria-labelledby="popular-title">
        <div className="section-heading">
          <h2 id="popular-title">Öne çıkanlar</h2>
          <Link href="/kesfet">Tümünü gör</Link>
        </div>
        <div className="story-grid">
          {stories.slice(0, 4).map((story) => (
            <StoryCard key={story.id} {...story} />
          ))}
        </div>
      </section>
      <section aria-labelledby="saved-title">
        <div className="section-heading">
          <h2 id="saved-title">Kaydedilenler</h2>
          <Link href="/kutuphane">Kütüphaneye git</Link>
        </div>
        <div className="story-grid">
          {stories
            .filter((story) => story.saved)
            .map((story) => (
              <StoryCard key={story.id} {...story} />
            ))}
        </div>
      </section>
    </AppShell>
  );
}
