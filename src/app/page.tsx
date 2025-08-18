"use client";

import Books from "./Books";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-between p-24">
      <Books />
    </main>
  );
}