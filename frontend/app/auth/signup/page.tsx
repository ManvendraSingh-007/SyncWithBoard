"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { apiFetch } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const response = await apiFetch("/auth/signup", {
        method: "POST",
        redirectOnUnauthorized: false,
        body: JSON.stringify({ username, email, password }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setError(data?.error ?? "Unable to create account");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex items-center border-b border-slate-200 bg-slate-50 px-6 py-10 lg:border-b-0 lg:border-r lg:px-12">
          <div className="mx-auto w-full max-w-xl">
            <p className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
              Start creating
            </p>
            <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Create an account for your boards.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
              Save your drawings, organize your workspaces, and collaborate with
              your team from one shared whiteboard hub.
            </p>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">Profiles</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Keep your workspace attached to you.
                </p>
              </div>
              <div className="border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">Sharing</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Invite teammates into live sessions.
                </p>
              </div>
              <div className="border border-slate-200 bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">History</p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  Keep track of saved creative work.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center px-6 py-10 sm:px-10 lg:px-12">
          <div className="mx-auto w-full max-w-md border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-700">SyncWithCanvas</p>
                <h2 className="mt-1 text-2xl font-semibold text-slate-900">
                  Sign Up
                </h2>
              </div>
              <Link
                href="/"
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Back
              </Link>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <div>
                <label
                  htmlFor="username"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Username
                </label>
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  placeholder="Choose a username"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                  required
                />
              </div>

              {error ? (
                <p className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-blue-700 transition hover:text-blue-800"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
