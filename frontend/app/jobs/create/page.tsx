"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createJob } from "@/lib/api";

export default function CreateJobPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await createJob(title, description);

      router.push("/dashboard");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Failed to create job"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">

        <button
          onClick={() => router.push("/dashboard")}
          className="text-gray-500 mb-6"
        >
          ← Back to Dashboard
        </button>

        <h1 className="text-3xl font-bold">
          Create Job
        </h1>

        <p className="text-gray-500 mt-2 mb-8">
          Add the job details that will be used to evaluate resumes.
        </p>

        <form
          onSubmit={handleSubmit}
          className="border rounded-xl p-6 space-y-6"
        >
          <div>
            <label className="block font-medium mb-2">
              Job Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Backend Engineer"
              className="w-full border rounded-lg p-3"
              required
            />
          </div>

          <div>
            <label className="block font-medium mb-2">
              Job Description
            </label>

            <textarea
              value={description}
              onChange={(e) =>
                setDescription(e.target.value)
              }
              placeholder="Describe the role, required skills, experience, responsibilities..."
              className="w-full border rounded-lg p-3 min-h-[250px]"
              required
            />
          </div>

          {error && (
            <p className="text-red-500">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white px-6 py-3 rounded-lg"
          >
            {loading ? "Creating..." : "Create Job"}
          </button>
        </form>

      </div>
    </main>
  );
}