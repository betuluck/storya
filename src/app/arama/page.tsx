import { AppShell, PageIntro, StoryCard } from "../components";
import { getPublishedStories } from "@/lib/story-catalog";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const query = ((await searchParams).q ?? "").trim();
  const stories = await getPublishedStories();
  const results = query
    ? stories.filter((story) =>
        [story.title, story.author, story.category].some((value) =>
          value.toLowerCase().includes(query.toLowerCase()),
        ),
      )
    : [];
  return (
    <AppShell title="Arama">
      <PageIntro
        description="Başlık, yazar veya kategori ara."
        eyebrow="Arama"
        title="Ne okumak istersin?"
      />
      <form className="search-form" role="search" action="/arama">
        <label htmlFor="story-search">Hikaye ara</label>
        <div className="search-row">
          <input id="story-search" name="q" placeholder="Başlık veya yazar" />
          <button className="button button-primary" type="submit">
            Ara
          </button>
        </div>
      </form>
      {query &&
        (results.length ? (
          <div className="story-grid search-results">
            {results.map((story) => (
              <StoryCard key={story.id} {...story} />
            ))}
          </div>
        ) : (
          <div className="empty-state" role="status">
            <strong>Sonuç bulunamadı</strong>
            <p>Başka bir arama deneyebilirsin.</p>
          </div>
        ))}
    </AppShell>
  );
}
