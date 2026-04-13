"use client";

import { useEffect, useMemo, useState } from "react";
import { LogOut, Mail, ShieldCheck, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";

type AuthUser = {
  user_id: number;
  username: string;
  email: string;
};

export default function DashboardProfilePage() {
  const router = useRouter();
  const [userData, setUserData] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [loadError, setLoadError] = useState("");

  const initials = useMemo(() => {
    if (!userData?.username) return "U";
    return userData.username.slice(0, 2).toUpperCase();
  }, [userData?.username]);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      try {
        setLoadError("");
        const response = await apiFetch("/auth/me");
        const data = await response.json().catch(() => null);

        if (!active) return;

        if (response.ok && data?.user) {
          setUserData({
            user_id: data.user.user_id ?? data.user.userId,
            username: data.user.username,
            email: data.user.email ?? "",
          });
        } else {
          setLoadError(data?.error ?? "Unable to load profile");
        }
      } catch {
        if (active) {
          setLoadError("Unable to load profile");
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      await apiFetch("/auth/logout", {
        method: "POST",
        redirectOnUnauthorized: false,
      });
    } finally {
      router.push("/auth/login");
      router.refresh();
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="h-full">
      <section className="flex min-h-[calc(100vh-4rem)] flex-col border-b border-slate-200 bg-white">
        <header className="border-b border-slate-200 px-5 py-5 sm:px-6">
          <p className="text-sm font-medium text-blue-700">Profile</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Account settings
          </h1>
        </header>

        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-5 py-6 sm:px-6 lg:py-8">
          <section className="border border-slate-200 bg-white">
            <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-blue-600 text-3xl font-semibold text-white">
                  {initials}
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-2xl font-semibold text-slate-900">
                    {isLoading ? "Loading..." : userData?.username}
                  </h2>
                  <p className="mt-1 truncate text-sm text-slate-500">
                    {isLoading ? "Fetching account details" : userData?.email}
                  </p>
                  <p className="mt-3 text-sm text-slate-500">
                    Manage your personal account for SyncWithCanvas.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? "Logging out..." : "Log out"}
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </section>

          {loadError ? (
            <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {loadError}
            </div>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
            <section className="border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Personal information
                </h3>
              </div>

              <div className="grid sm:grid-cols-2">
                <div className="border-b border-slate-200 p-5 sm:border-r">
                  <p className="text-sm text-slate-500">Username</p>
                  <p className="mt-2 text-base font-medium text-slate-900">
                    {isLoading ? "Loading..." : userData?.username}
                  </p>
                </div>
                <div className="border-b border-slate-200 p-5">
                  <p className="text-sm text-slate-500">Email address</p>
                  <p className="mt-2 break-all text-base font-medium text-slate-900">
                    {isLoading ? "Loading..." : userData?.email}
                  </p>
                </div>
                <div className="p-5 sm:border-r">
                  <p className="text-sm text-slate-500">User ID</p>
                  <p className="mt-2 text-base font-medium text-slate-900">
                    {isLoading ? "--" : userData?.user_id}
                  </p>
                </div>
                <div className="border-t border-slate-200 p-5 sm:border-t-0">
                  <p className="text-sm text-slate-500">Session status</p>
                  <p className="mt-2 text-base font-medium text-slate-900">
                    Active
                  </p>
                </div>
              </div>
            </section>

            <aside className="border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h3 className="text-sm font-semibold text-slate-900">
                  Security
                </h3>
              </div>

              <div className="space-y-0">
                <div className="flex items-start gap-3 border-b border-slate-200 p-5">
                  <User className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Profile identity
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      Your boards and future team activity are connected to this
                      account.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 border-b border-slate-200 p-5">
                  <Mail className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Verified email
                    </p>
                    <p className="mt-1 break-all text-sm leading-6 text-slate-500">
                      {isLoading ? "Loading..." : userData?.email}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 text-slate-400" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Secure session
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                      You are currently signed in and authenticated.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
