import Link from "next/link";
import { AppShell, PageIntro, StoryCard } from "./components";
import { sampleStories } from "@/lib/sample-data";

export default function Home() {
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
        <Link className="button button-primary" href="/oku/sample-001">
          Devam et
        </Link>
      </section>
      <section aria-labelledby="popular-title">
        <div className="section-heading">
          <h2 id="popular-title">Öne çıkanlar</h2>
          <Link href="/kesfet">Tümünü gör</Link>
        </div>
        <div className="story-grid">
          {sampleStories
            .filter((story) => story.progress)
            .map((story) => (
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
          {sampleStories
            .filter((story) => story.saved)
            .map((story) => (
              <StoryCard key={story.id} {...story} />
            ))}
        </div>
      </section>
    </AppShell>
  );
}
