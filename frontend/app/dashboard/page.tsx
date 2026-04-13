"use client";

import { useEffect, useMemo, useState } from "react";
import {
  HelpCircle,
  Plus,
  Settings,
  Shapes,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

const sidebarIcons = [
  {
    label: "Create",
    icon: <Plus />,
    url: "/dashboard/create",
  },
  {
    label: "Boards",
    icon: <Shapes />,
    url: "/dashboard/create",
  },
  {
    label: "Team",
    icon: <Users />,
    url: "/dashboard/team",
  },
  {
    label: "Help",
    icon: <HelpCircle />,
    url: "/dashboard/help",
  },
];

type AuthUser = {
  user_id: number;
  username: string;
  email: string;
};

export default function DashboardShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [userLoadError, setUserLoadError] = useState("");

  const initials = useMemo(() => {
    if (!user?.username) return "U";
    return user.username.slice(0, 2).toUpperCase();
  }, [user?.username]);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        setUserLoadError("");
        const response = await apiFetch("/auth/me");
        const data = await response.json().catch(() => null);

        if (!active) return;

        if (response.ok && data?.user) {
          setUser({
            user_id: data.user.user_id ?? data.user.userId,
            username: data.user.username,
            email: data.user.email ?? "",
          });
        } else {
          setUserLoadError(data?.error ?? "Unable to load account");
        }
      } catch {
        if (active) {
          setUserLoadError("Unable to load account");
        }
      } finally {
        if (active) {
          setIsLoadingUser(false);
        }
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <section className="flex min-h-screen bg-slate-50">
        <aside className="hidden w-20 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col lg:items-center lg:justify-between lg:py-5">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500">
              <div className="grid grid-cols-2 gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              {sidebarIcons.map((item, index) => (
                <Link
                  key={item.label}
                  className={`flex h-11 w-11 cursor-pointer items-center justify-center transition ${
                    index === 0
                      ? "bg-blue-600 text-white"
                      : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                  }`}
                  aria-label={item.label}
                  title={item.label}
                  href={item.url}
                >
                  {item.icon}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              className="flex h-11 w-11 cursor-pointer items-center justify-center text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>

            <Link
              href="/dashboard/profile"
              className="flex h-11 w-11 cursor-pointer items-center justify-center border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              aria-label="User"
              title="User"
            >
              <User className="h-5 w-5" />
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center border border-slate-200 bg-slate-50 text-slate-500 lg:hidden">
                <div className="grid grid-cols-2 gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
                </div>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  SyncWithCanvas
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-slate-900">
                  {isLoadingUser ? "Loading..." : user?.username}
                </p>
                <p className="text-xs text-slate-500">
                  {isLoadingUser
                    ? "Fetching account"
                    : userLoadError || user?.email}
                </p>
              </div>
              <div className="flex h-10 min-w-10 items-center justify-center border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700">
                {initials}
              </div>
            </div>
          </header>

          <div className="min-h-0 flex-1">{children}</div>
        </div>

        <div className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white p-2 lg:hidden">
          <div className="flex items-center justify-around">
            {sidebarIcons.map((item, index) => (
              <Link
                key={item.label}
                className={`flex cursor-pointer flex-col items-center gap-1 px-3 py-2 text-[11px] font-medium transition ${
                  index === 0
                    ? "bg-blue-600 text-white"
                    : "text-slate-500 hover:bg-blue-50 hover:text-blue-700"
                }`}
                aria-label={item.label}
                href={item.url}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
            <Link
              href="/dashboard/profile"
              className="flex cursor-pointer flex-col items-center gap-1 px-3 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
              aria-label="User"
            >
              <User className="h-5 w-5" />
              <span>{isLoadingUser ? "User" : user?.username}</span>
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
