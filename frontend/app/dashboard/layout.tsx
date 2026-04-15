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
import { usePathname } from "next/navigation";
import { apiFetch } from "@/lib/api";

const sidebarIcons = [
  {
    label: "Overview",
    icon: <Shapes className="h-5 w-5" />,
    url: "/dashboard",
  },
  {
    label: "Create & Manage",
    icon: <Plus className="h-5 w-5" />,
    url: "/dashboard/create",
  },
  {
    label: "Team",
    icon: <Users className="h-5 w-5" />,
    url: "/dashboard/team",
  },
  {
    label: "Help",
    icon: <HelpCircle className="h-5 w-5" />,
    url: "/dashboard/help",
  },
];

type AuthUser = {
  user_id: number;
  username: string;
  email: string;
};

export default function DashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [userLoadError, setUserLoadError] = useState("");
  const pathname = usePathname();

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
        {/* Sidebar */}
        <aside className="hidden w-20 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col lg:items-center lg:justify-between lg:py-6">
          <div className="flex flex-col items-center gap-8">
            <Link href="/dashboard" className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-500 transition hover:bg-slate-100">
              <div className="grid grid-cols-2 gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
              </div>
            </Link>

            <div className="flex flex-col items-center gap-4">
              {sidebarIcons.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <Link
                    key={item.label}
                    href={item.url}
                    className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                        : "text-slate-400 hover:bg-slate-50 hover:text-blue-600"
                    }`}
                    aria-label={item.label}
                    title={item.label}
                  >
                    {item.icon}
                  </Link>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col items-center gap-4">
            <Link
              href="/dashboard/settings"
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${
                pathname === "/dashboard/settings"
                  ? "bg-blue-600 text-white shadow-lg shadow-blue-200"
                  : "text-slate-400 hover:bg-slate-50 hover:text-blue-600"
              }`}
              aria-label="Settings"
              title="Settings"
            >
              <Settings className="h-5 w-5" />
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6">
            <div className="flex items-center gap-4 lg:hidden">
               <div className="grid grid-cols-2 gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-200" />
                </div>
              <h1 className="text-sm font-bold tracking-tight text-slate-900">
                SyncWithCanvas
              </h1>
            </div>
            
            <div className="hidden lg:block">
               <h1 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Workspace / {sidebarIcons.find(i => i.url === pathname)?.label || "Overview"}
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-blue-600">
                {initials}
              </div>
            </div>
          </header>

          {/* Page Content */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            {children}
          </div>
        </div>

        {/* Mobile Bottom Nav */}
        <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-slate-200 bg-white px-4 py-2 lg:hidden">
          <div className="flex items-center justify-around">
            {sidebarIcons.map((item) => {
              const isActive = pathname === item.url;
              return (
                <Link
                  key={item.label}
                  href={item.url}
                  className={`flex flex-col items-center gap-1 rounded-lg px-3 py-1.5 transition ${
                    isActive ? "text-blue-600" : "text-slate-400"
                  }`}
                >
                  {item.icon}
                  <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label.split(' ')[0]}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </section>
    </main>
  );
}
