"use client";

export default function Error({ retry }: { retry: () => void }) {
  return (
    <main className="first">
      <h1>The report could not be opened</h1>
      <p className="lead">The saved data did not load. Your reports are not lost.</p>
      <button className="button" onClick={() => retry()}>Try again</button>
    </main>
  );
}
