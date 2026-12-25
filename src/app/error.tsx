"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="route-state" role="alert">
      <div className="panel">
        <p className="eyebrow">Storya</p>
        <h1>Bir sorun oluştu</h1>
        <p>Sayfa yüklenirken beklenmeyen bir hata oluştu.</p>
        <button
          className="button button-primary"
          type="button"
          onClick={() => reset()}
        >
          Tekrar dene
        </button>
      </div>
    </main>
  );
}
