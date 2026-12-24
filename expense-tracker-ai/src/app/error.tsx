"use client";

import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="card mx-auto mt-12 max-w-md p-8 text-center" role="alert">
      <h1 className="text-xl font-semibold">This page stopped working</h1>
      <p className="mt-2 text-muted">Your saved expenses haven&apos;t been changed.</p>
      <button type="button" className="btn-primary mt-6" onClick={reset}>
        Reload this page
      </button>
    </div>
  );
}
