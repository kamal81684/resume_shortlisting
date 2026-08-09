"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getResume } from "@/lib/api";

interface Breakdown {
  skill_match: number;
  experience: number;
  projects: number;
  achievements: number;
}

interface Feedback {
  breakdown: Breakdown;
  matched_skills: string[];
  missing_skills: string[];
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
}

interface Resume {
  id: number;
  job_id: number;
  candidate_name: string;
  resume_text: string;
  score: number | null;
  feedback: Feedback | null;
}

export default function ResumePage() {
  const params = useParams();
  const router = useRouter();

  const resumeId = Number(params.id);

  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResume() {
      try {
        const token = localStorage.getItem("token");

        if (!token) {
          router.push("/login");
          return;
        }

        const data = await getResume(resumeId);

        setResume(data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Failed to load resume"
        );
      } finally {
        setLoading(false);
      }
    }

    if (resumeId) {
      loadResume();
    }
  }, [resumeId, router]);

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

  if (!resume) {
    return (
      <main className="min-h-screen p-8">
        Resume not found
      </main>
    );
  }

  const feedback = resume.feedback;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">

        <button
          onClick={() =>
            router.push(`/jobs/${resume.job_id}`)
          }
          className="text-gray-500 mb-6"
        >
          ← Back to Job
        </button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            {resume.candidate_name}
          </h1>

          <p className="text-gray-500 mt-2">
            Candidate #{resume.id}
          </p>
        </div>

        {!feedback ? (
          <div className="border rounded-xl p-8 text-center">
            <h2 className="text-xl font-semibold">
              Resume has not been evaluated yet
            </h2>

            <p className="text-gray-500 mt-2">
              Go back to the job page and evaluate this resume.
            </p>
          </div>
        ) : (
          <>
            {/* Overall Score */}

            <div className="border rounded-xl p-6 mb-6">
              <p className="text-gray-500">
                Overall Score
              </p>

              <p className="text-5xl font-bold mt-2">
                {resume.score}/100
              </p>

              <p className="mt-3 font-semibold">
                Recommendation:{" "}
                {feedback.recommendation}
              </p>
            </div>

            {/* Score Breakdown */}

            <div className="border rounded-xl p-6 mb-6">
              <h2 className="text-xl font-semibold mb-5">
                Score Breakdown
              </h2>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                <ScoreCard
                  title="Skill Match"
                  score={feedback.breakdown.skill_match}
                />

                <ScoreCard
                  title="Experience"
                  score={feedback.breakdown.experience}
                />

                <ScoreCard
                  title="Projects"
                  score={feedback.breakdown.projects}
                />

                <ScoreCard
                  title="Achievements"
                  score={feedback.breakdown.achievements}
                />

              </div>
            </div>

            {/* Skills */}

            <div className="grid md:grid-cols-2 gap-6 mb-6">

              <div className="border rounded-xl p-6">
                <h2 className="text-xl font-semibold">
                  Matched Skills
                </h2>

                <div className="mt-4 space-y-2">
                  {feedback.matched_skills.map(
                    (skill) => (
                      <div
                        key={skill}
                        className="border rounded-lg p-2"
                      >
                        ✓ {skill}
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="border rounded-xl p-6">
                <h2 className="text-xl font-semibold">
                  Missing Skills
                </h2>

                <div className="mt-4 space-y-2">
                  {feedback.missing_skills.map(
                    (skill) => (
                      <div
                        key={skill}
                        className="border rounded-lg p-2"
                      >
                        ✗ {skill}
                      </div>
                    )
                  )}
                </div>
              </div>

            </div>

            {/* Strengths & Weaknesses */}

            <div className="grid md:grid-cols-2 gap-6">

              <div className="border rounded-xl p-6">
                <h2 className="text-xl font-semibold">
                  Strengths
                </h2>

                <ul className="mt-4 space-y-3">
                  {feedback.strengths.map(
                    (strength) => (
                      <li key={strength}>
                        • {strength}
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div className="border rounded-xl p-6">
                <h2 className="text-xl font-semibold">
                  Weaknesses
                </h2>

                <ul className="mt-4 space-y-3">
                  {feedback.weaknesses.map(
                    (weakness) => (
                      <li key={weakness}>
                        • {weakness}
                      </li>
                    )
                  )}
                </ul>
              </div>

            </div>
          </>
        )}
      </div>
    </main>
  );
}

function ScoreCard({
  title,
  score,
}: {
  title: string;
  score: number;
}) {
  return (
    <div className="border rounded-lg p-4">
      <p className="text-gray-500 text-sm">
        {title}
      </p>

      <p className="text-2xl font-bold mt-2">
        {score}/100
      </p>
    </div>
  );
}
