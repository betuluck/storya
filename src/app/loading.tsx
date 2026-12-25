export default function Loading() {
  return (
    <main className="route-state" aria-busy="true" aria-live="polite">
      <div className="panel">
        <p className="eyebrow">Storya</p>
        <p>Yükleniyor…</p>
      </div>
    </main>
  );
}
