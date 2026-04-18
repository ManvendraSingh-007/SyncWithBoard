"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Users, 
  Lock, 
  Unlock,
  Loader2,
  Shield,
  Layout
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function CreateRoomPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [password, setPassword] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await apiFetch("/api/rooms", {
        method: "POST",
        body: JSON.stringify({
          name,
          maxPlayers,
          password: isPublic ? "" : password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push(`/room/${data.id}`);
      } else {
        setError(data.error || "Failed to create room");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto space-y-8 pb-24 lg:pb-10">
      <Link 
        href="/dashboard/team" 
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Team Rooms
      </Link>

      <section>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">
          Create Collaborative Room
        </h1>
        <p className="mt-2 text-slate-500 text-sm">
          Set up a shared space for real-time collaboration with your team.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-600">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-900">Room Name</label>
          <div className="relative">
            <Layout className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" 
              required
              placeholder="Design Brainstorming..." 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Max Participants</label>
            <div className="relative">
              <Users className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select 
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
                className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              >
                {[2, 3, 4, 5, 6, 7, 8].map(num => (
                  <option key={num} value={num}>{num} Participants</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-900">Privacy</label>
            <div className="flex rounded-xl border border-slate-200 p-1 bg-white">
              <button
                type="button"
                onClick={() => setIsPublic(true)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  isPublic ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Unlock className="h-3.5 w-3.5" />
                Public
              </button>
              <button
                type="button"
                onClick={() => setIsPublic(false)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-xs font-semibold transition ${
                  !isPublic ? "bg-blue-600 text-white shadow-sm" : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                Private
              </button>
            </div>
          </div>
        </div>

        {!isPublic && (
          <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
            <label className="text-sm font-semibold text-slate-900">Room Password</label>
            <div className="relative">
              <Shield className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input 
                type="password" 
                required={!isPublic}
                placeholder="Enter room password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
              />
            </div>
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">
              Only people with the password can join this room.
            </p>
          </div>
        )}

        <div className="pt-4">
          <button 
            type="submit"
            disabled={isLoading || !name}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 py-4 text-sm font-bold text-white transition hover:bg-blue-700 shadow-lg shadow-blue-100 disabled:bg-slate-200 disabled:shadow-none cursor-pointer"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              "Initialize Collaborative Space"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
