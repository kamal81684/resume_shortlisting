"use client";

import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-3xl font-bold">
        Resume Shortlisting
      </h1>

      <p className="text-gray-500 mt-3">
        Shortlist the right candidates with AI
      </p>

      <button
        onClick={() => router.push("/login")}
        className="mt-6 bg-black text-white px-6 py-3 rounded-lg"
      >
        Get Started
      </button>
    </main>
  );
}
