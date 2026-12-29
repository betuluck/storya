"use client";
import { useMemo, useState } from "react";
import { StoryCard } from "../components";
import type { SampleStory } from "@/lib/sample-data";
import { BOOK_CATEGORIES } from "@/lib/categories";

export function ExploreClient({
  stories,
}: {
  stories: readonly SampleStory[];
}) {
  const [category, setCategory] = useState("Tümü");
  const [sort, setSort] = useState("newest");
  const categories = [
    "Tümü",
    ...new Set([...BOOK_CATEGORIES, ...stories.map((story) => story.category)]),
  ];
  const filtered = useMemo(
    () =>
      [
        ...stories.filter(
          (story) => category === "Tümü" || story.category === category,
        ),
      ].sort((a, b) =>
        sort === "title"
          ? a.title.localeCompare(b.title, "tr")
          : b.updatedAt.localeCompare(a.updatedAt),
      ),
    [category, sort, stories],
  );
  return (
    <>
      <div className="filter-bar" aria-label="Keşfet filtreleri">
        <label>
          Kategori
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Sırala
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">En yeni</option>
            <option value="title">Başlığa göre</option>
          </select>
        </label>
      </div>
      {filtered.length ? (
        <div className="story-grid">
          {filtered.map((story) => (
            <StoryCard key={story.id} {...story} />
          ))}
        </div>
      ) : (
        <div className="empty-state" role="status">
          <strong>Bu filtrede hikaye bulunamadı</strong>
          <p>Başka bir kategori deneyebilirsin.</p>
        </div>
      )}
    </>
  );
}

