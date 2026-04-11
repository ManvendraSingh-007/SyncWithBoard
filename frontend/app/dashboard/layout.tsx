"use client";

import { useState } from "react";
import { HelpCircle, Plus, Settings, Shapes, User, Users } from "lucide-react";
import Link from "next/link";

const sidebarIcons = [
  {
    label: "Create",
    icon: <Plus />,
    url: "/dashboard/create"
  },
  {
    label: "Boards",
    icon: <Shapes />,
    url: "/dashboard/create"
  },
  {
    label: "Team",
    icon: <Users />,
    url: "/dashboard/team"
  },
  {
    label: "Help",
    icon: <HelpCircle />,
    url: "/dashboard/help"
  },
];

export default function RootLayout(
  { children }: Readonly<{ children: React.ReactNode }>
) {
  const [showUserCard, setShowUserCard] = useState(false);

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

          <div className="relative flex flex-col items-center gap-2">
            <button
              type="button"
              className="flex h-11 w-11 cursor-pointer items-center justify-center text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </button>
            <button
              type="button"
              className="flex h-11 w-11 cursor-pointer items-center justify-center border border-slate-200 bg-white text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
              aria-label="User"
              title="User"
              onClick={() => setShowUserCard((value) => !value)}
            >
              <User className="h-5 w-5" />
            </button>

            {showUserCard ? (
              <div className="absolute bottom-0 left-16 z-20 w-64 border border-slate-200 bg-white p-4 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center bg-blue-600 text-sm font-semibold text-white">
                    G
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      Guest User
                    </p>
                    <p className="text-xs text-slate-500">
                      Saving requires login
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-100"
                  >
                    View profile
                  </button>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center justify-between  px-3 py-2 text-sm font-medium text-gray-500 transition hover:bg-slate-100"
                  >
                    Log in to save
                  </button>
                </div>
              </div>
            ) : null}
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

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="cursor-pointer rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
              >
                Log In
              </button>
              <button
                type="button"
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
              >
                Sign Up
              </button>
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
                href={
                  item.label === "Create"
                    ? "/dashboard/create"
                    : item.label === "Boards"
                      ? "/dashboard"
                      : item.label === "Team"
                        ? "/dashboard/team"
                        : "/dashboard/help"
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setShowUserCard((value) => !value)}
              className="flex cursor-pointer flex-col items-center gap-1 px-3 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
              aria-label="User"
            >
              <User className="h-5 w-5" />
              <span>User</span>
            </button>
          </div>

          {showUserCard ? (
            <div className="mt-2 border border-slate-200 bg-white p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center bg-blue-600 text-sm font-semibold text-white">
                  G
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Guest User</p>
                  <p className="text-xs text-slate-500">Sign in when you want to save</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}
