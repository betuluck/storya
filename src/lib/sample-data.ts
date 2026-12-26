export type SampleStory = {
  id: string;
  title: string;
  author: string;
  category: string;
  updatedAt: string;
  coverUrl?: string | null;
  progress?: number;
  saved?: boolean;
};

export const sampleStories = [
  {
    id: "sample-001",
    title: "Kayıp Pusula",
    author: "Deniz Arda",
    category: "Fantastik",
    updatedAt: "2026-12-18",
    progress: 42,
    saved: true,
  },
  {
    id: "sample-002",
    title: "Son İstasyon",
    author: "Ece Yalın",
    category: "Bilim Kurgu",
    updatedAt: "2026-12-17",
    saved: true,
  },
] satisfies readonly SampleStory[];
