"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getMyJobs } from "@/lib/api";

interface Job {
  id: number;
  title: string;
  description: string;
}

export default function Dashboard() {
  const router = useRouter();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadJobs() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const data = await getMyJobs();

        setJobs(data.jobs);

      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load jobs"
        );
      } finally {
        setLoading(false);
      }
    }

    loadJobs();
  }, [router]);

  function logout() {
    localStorage.removeItem("token");
    router.push("/login");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading...
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">
            Dashboard
          </h1>

          <p className="text-gray-500">
            Manage your job openings
          </p>
        </div>

        <button
          onClick={logout}
          className="border px-4 py-2 rounded-lg"
        >
          Logout
        </button>
      </div>

      {error && (
        <p className="text-red-500 mb-4">
          {error}
        </p>
      )}

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">
          My Jobs
        </h2>

        <button
          onClick={() => router.push("/jobs/create")}
          className="bg-black text-white px-4 py-2 rounded-lg"
        >
          + Create Job
        </button>
      </div>

      {jobs.length === 0 ? (
        <div className="border rounded-xl p-10 text-center">
          <h3 className="text-lg font-semibold">
            No jobs yet
          </h3>

          <p className="text-gray-500 mt-2">
            Create your first job opening.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="border rounded-xl p-5"
            >
              <h3 className="text-xl font-semibold">
                {job.title}
              </h3>

              <p className="text-gray-600 mt-2">
                {job.description}
              </p>

              <button
                onClick={() =>
                  router.push(`/jobs/${job.id}`)
                }
                className="mt-4 border px-4 py-2 rounded-lg"
              >
                View Job
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}