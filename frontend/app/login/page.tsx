"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      const data = await login(email, password);

      localStorage.setItem(
        "token",
        data.access_token
      );

      router.push("/dashboard");

    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Login failed"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md p-8 border rounded-xl space-y-5"
      >
        <div>
          <h1 className="text-3xl font-bold">
            Resume Shortlisting
          </h1>

          <p className="text-gray-500 mt-2">
            Login to your recruiter account
          </p>
        </div>

        <div>
          <label className="block mb-2">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="block mb-2">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg p-3"
            placeholder="••••••••"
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
          className="w-full bg-black text-white rounded-lg p-3"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
        <p className="text-center text-sm">
        Don&apos;t have an account?{" "}
        <button
            type="button"
            onClick={() => router.push("/signup")}
            className="underline"
        >
            Sign Up
        </button>
        </p>
      </form>
    </main>
  );
}