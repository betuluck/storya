import Link from "next/link";
import type { ReactNode } from "react";

export function Icon({
  name,
  size = 20,
}: {
  name:
    | "home"
    | "compass"
    | "category"
    | "search"
    | "library"
    | "studio"
    | "profile";
  size?: number;
}) {
  const paths = {
    home: "M3 11.5 12 4l9 7.5M5 10v10h5v-6h4v6h5V10",
    compass: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm3-15-2 6-6 2 2-6 6-2Z",
    category: "M4 4h6v6H4V4Zm10 0h6v6h-6V4ZM4 14h6v6H4v-6Zm10 0h6v6h-6v-6Z",
    search: "m21 21-4.35-4.35m2.35-5.65a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
    library: "M4 19V5m5 14V5m5 14V5m5 14V5",
    studio: "M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z",
    profile: "M20 21a8 8 0 0 0-16 0m12-13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  };

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      <path
        d={paths[name]}
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function AppShell({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  const nav = [
    { href: "/", label: "Ana sayfa", icon: "home" as const },
    { href: "/kesfet", label: "Keşfet", icon: "compass" as const },
    { href: "/kategori", label: "Kategori", icon: "category" as const },
    { href: "/arama", label: "Ara", icon: "search" as const },
    { href: "/kutuphane", label: "Kütüphane", icon: "library" as const },
    { href: "/studio", label: "Stüdyo", icon: "studio" as const },
    { href: "/profil", label: "Profil", icon: "profile" as const },
    { href: "/yonetim", label: "Yönetim", icon: "studio" as const },
    { href: "/yayinevi", label: "Yayınevi", icon: "studio" as const },
  ];

  return (
    <>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Storya ana sayfa">
          S
        </Link>
        <strong>{title}</strong>
      </header>
      <div className="app-layout">
        <aside className="sidebar" aria-label="Birincil gezinme">
          <Link
            className="brand sidebar-brand"
            href="/"
            aria-label="Storya ana sayfa"
          >
            S
          </Link>
          <nav>
            {nav.map((item) => (
              <Link href={item.href} key={item.href}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>
        </aside>
        <main className="content">{children}</main>
      </div>
      <nav className="bottom-nav" aria-label="Mobil gezinme">
        {nav.map((item) => (
          <Link href={item.href} key={item.href}>
            <Icon name={item.icon} />
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}

export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <header className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

export function StoryCard({
  id,
  title,
  author,
  category,
  progress,
  coverUrl,
  coverPosition = "50% 50%",
}: {
  id?: string;
  title: string;
  author: string;
  category: string;
  progress?: number;
  coverUrl?: string | null;
  coverPosition?: string;
}) {
  return (
    <article className="story-card" data-story-id={id}>
      <div
        className="story-cover"
        aria-label={`${title} kapak görseli`}
        role={coverUrl ? "img" : undefined}
        style={
          coverUrl
            ? {
                backgroundImage: `url(${coverUrl})`,
                backgroundPosition: coverPosition,
              }
            : undefined
        }
      >
        {!coverUrl && <span>{title.charAt(0)}</span>}
      </div>
      <div className="story-card-body">
        <span className="category">{category}</span>
        <h2>{title}</h2>
        <p>{author}</p>
        {progress !== undefined && (
          <p className="progress-label">%{progress} tamamlandı</p>
        )}
        <Link
          className="button button-secondary"
          href={`/oku/${id ?? "sample-001"}`}
        >
          Oku
        </Link>
      </div>
    </article>
  );
}
