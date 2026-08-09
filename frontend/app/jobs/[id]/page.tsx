"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  getJob,
  getJobResumes,
  uploadResume,
  evaluateResume,
} from "@/lib/api";

interface Job {
  id: number;
  title: string;
  description: string;
}

interface Resume {
  id: number;
  candidate_name: string;
  score: number | null;
}

export default function JobDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const jobId = Number(params.id);

  const [job, setJob] = useState<Job | null>(null);
  const [resumes, setResumes] = useState<Resume[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [candidateName, setCandidateName] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [evaluatingId, setEvaluatingId] =
    useState<number | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const jobData = await getJob(jobId);
        const resumeData = await getJobResumes(jobId);

        setJob(jobData);
        setResumes(resumeData.resumes);

      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load job"
        );
      } finally {
        setLoading(false);
      }
    }

    if (jobId) {
      loadData();
    }
  }, [jobId, router]);

  async function handleUpload() {
    if (!candidateName.trim()) {
      setUploadError("Please enter candidate name");
      return;
    }

    if (!selectedFile) {
      setUploadError("Please select a PDF");
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setUploadError("Only PDF files are allowed");
      return;
    }

    try {
      setUploading(true);
      setUploadError("");

      await uploadResume(
        jobId,
        candidateName,
        selectedFile
      );

      setCandidateName("");
      setSelectedFile(null);

      // Reload candidates
      const data = await getJobResumes(jobId);
      setResumes(data.resumes);

    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : "Upload failed"
      );
    } finally {
      setUploading(false);
    }
  }

  async function handleEvaluate(resumeId: number) {
    try {
      setEvaluatingId(resumeId);

      await evaluateResume(resumeId);

      const data = await getJobResumes(jobId);

      setResumes(data.resumes);

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Evaluation failed"
      );
    } finally {
      setEvaluatingId(null);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading...
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen p-8">
        <p className="text-red-500">{error}</p>
      </main>
    );
  }

  if (!job) {
    return (
      <main className="min-h-screen p-8">
        Job not found
      </main>
    );
  }

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() => router.push("/dashboard")}
          className="text-gray-500 mb-6"
        >
          ← Back to Dashboard
        </button>

        {/* Job information */}

        <div className="border rounded-xl p-6 mb-8">
          <h1 className="text-3xl font-bold">
            {job.title}
          </h1>

          <h2 className="text-lg font-semibold mt-6 mb-2">
            Job Description
          </h2>

          <p className="whitespace-pre-wrap text-gray-600">
            {job.description}
          </p>
        </div>

        {/* Upload section */}

        <div className="border rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold">
            Upload Resume
          </h2>

          <p className="text-gray-500 mt-2 mb-6">
            Upload a candidate&apos;s PDF resume for this job.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block font-medium mb-2">
                Candidate Name
              </label>

              <input
                type="text"
                value={candidateName}
                onChange={(e) =>
                  setCandidateName(e.target.value)
                }
                placeholder="e.g. John Doe"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block font-medium mb-2">
                Resume PDF
              </label>

              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setSelectedFile(file);
                }}
                className="w-full border rounded-lg p-3"
              />
            </div>

            {selectedFile && (
              <p className="text-sm text-gray-500">
                Selected: {selectedFile.name}
              </p>
            )}

            {uploadError && (
              <p className="text-red-500">
                {uploadError}
              </p>
            )}

            <button
              onClick={handleUpload}
              disabled={uploading}
              className="bg-black text-white px-5 py-2 rounded-lg"
            >
              {uploading
                ? "Uploading..."
                : "Upload Resume"}
            </button>
          </div>
        </div>

        {/* Candidates */}

        <div>
          <h2 className="text-xl font-semibold mb-4">
            Candidates
          </h2>

          {resumes.length === 0 ? (
            <div className="border rounded-xl p-8 text-center">
              <p className="text-gray-500">
                No resumes uploaded yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className="border rounded-xl p-5 flex items-center justify-between"
                >
                  <div>
                    <h3 className="font-semibold">
                      {resume.candidate_name}
                    </h3>

                    <p className="text-gray-500 text-sm">
                      Resume #{resume.id}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold">
                      {resume.score !== null
                        ? `${resume.score}/100`
                        : "Not evaluated"}
                    </span>

                    {resume.score === null && (
                      <button
                        onClick={() => handleEvaluate(resume.id)}
                        disabled={evaluatingId === resume.id}
                        className="bg-black text-white px-4 py-2 rounded-lg"
                      >
                        {evaluatingId === resume.id
                          ? "Evaluating..."
                          : "Evaluate"}
                      </button>
                    )}

                    <button
                      onClick={() =>
                        router.push(`/resumes/${resume.id}`)
                      }
                      className="border px-4 py-2 rounded-lg"
                    >
                      View
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
