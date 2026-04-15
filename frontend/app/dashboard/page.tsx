"use client";

import { useEffect, useState } from "react";
import { 
  Plus, 
  ArrowRight, 
  Clock, 
  Layout, 
  Shapes,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type Board = {
  id: string;
  name: string;
  description?: string | null;
  is_public: boolean;
  updated_at: string;
};

export default function DashboardPage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<{username: string} | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [boardsRes, userRes] = await Promise.all([
          apiFetch("/board/list"),
          apiFetch("/auth/me")
        ]);
        
        const boardsData = await boardsRes.json();
        const userData = await userRes.json();

        if (boardsRes.ok) setBoards(boardsData.boards || []);
        if (userRes.ok) setUser(userData.user);
      } catch (err) {
        console.error("Failed to load dashboard data", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const recentBoards = boards.slice(0, 4);

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8 pb-24 lg:pb-10">
      {/* Simple Header Section */}
      <section className="flex flex-col gap-4 border-b border-slate-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-600 uppercase tracking-wider">Overview</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            Welcome back, {user?.username || "User"}
          </h1>
          <p className="mt-2 text-slate-500 text-sm">
            Manage your collaborative whiteboards and team activity.
          </p>
        </div>
        <div className="flex gap-3">
          <Link 
            href="/dashboard/create" 
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Board
          </Link>
        </div>
      </section>

      {/* Stats Row - Clean Boxes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "Total Boards", value: boards.length, icon: <Layout className="h-5 w-5" /> },
          { label: "Recent Activity", value: boards.length > 0 ? "Today" : "N/A", icon: <Clock className="h-5 w-5" /> },
          { label: "Active Team", value: "Only you", icon: <Shapes className="h-5 w-5" /> },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col gap-1 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase tracking-wider">{stat.label}</span>
              {stat.icon}
            </div>
            <p className="mt-2 text-2xl font-semibold text-slate-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Boards - Grid of clean cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-lg font-semibold text-slate-900">Recent Boards</h2>
          <Link href="/dashboard/create" className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1">
            View all <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
            ))}
          </div>
        ) : boards.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {recentBoards.map((board) => (
              <Link 
                key={board.id} 
                href={`/whiteboard/${board.id}`}
                className="group flex flex-col rounded-xl border border-slate-200 bg-white p-4 transition hover:border-blue-400 hover:bg-slate-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400 group-hover:border-blue-200 group-hover:bg-white group-hover:text-blue-600 transition">
                    <Shapes className="h-5 w-5" />
                  </div>
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded border ${board.is_public ? 'border-emerald-100 bg-emerald-50 text-emerald-600' : 'border-slate-100 bg-slate-50 text-slate-500'}`}>
                    {board.is_public ? 'Public' : 'Private'}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="font-semibold text-slate-900 truncate">
                    {board.name}
                  </h3>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400 font-medium">
                    <span>{new Date(board.updated_at).toLocaleDateString()}</span>
                    <ArrowRight className="h-3.5 w-3.5 transform transition group-hover:translate-x-1 group-hover:text-blue-600" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white py-12 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-slate-200 text-slate-300 mb-4">
              <Layout className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-semibold text-slate-900">No boards created</h3>
            <p className="mt-1 text-xs text-slate-500 max-w-[200px] mx-auto">
              Start your first drawing to see it appear here on your dashboard.
            </p>
            <Link 
              href="/dashboard/create" 
              className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Get Started
            </Link>
          </div>
        )}
      </section>

      {/* Quick Help Section - Simplified */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex gap-4 items-start hover:border-slate-300 transition">
          <div className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400 text-xs font-bold">?</div>
          <div>
            <h4 className="font-semibold text-slate-900 text-sm">Documentation</h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Learn how to use shortcuts and collaborate in real-time.</p>
            <button className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700">Read more</button>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 flex gap-4 items-start hover:border-slate-300 transition">
          <div className="h-8 w-8 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center text-slate-400">
            <Plus className="h-4 w-4" />
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 text-sm">Join Team</h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">Invite your teammates to draw together on a shared workspace.</p>
            <button className="mt-2 text-xs font-semibold text-blue-600 hover:text-blue-700">Invite members</button>
          </div>
        </div>
      </section>
    </div>
  );
}
