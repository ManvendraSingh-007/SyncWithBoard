"use client";

import { useEffect, useState } from "react";
import { 
  Plus, 
  Users, 
  ArrowRight, 
  Shield, 
  ShieldOff,
  Users2,
  Loader2,
  Search,
  Hash,
  Share2,
  Check,
  Calendar,
  Zap
} from "lucide-react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

type Room = {
  id: string;
  name: string;
  roomCode: string;
  maxPlayers: number;
  isActive: boolean;
  createdAt: string;
  passwordHash?: string;
};

export default function TeamDashboardPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [copyId, setCopyId] = useState<string | null>(null);

  const loadRooms = async (query: string = "") => {
    try {
      setIsLoading(true);
      const res = await apiFetch(`/api/rooms?search=${query}`);
      const data = await res.json();
      if (res.ok) {
        setRooms(data.rooms || []);
      }
    } catch (err) {
      console.error("Failed to load rooms", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadRooms(searchQuery);
  };

  const handleInvite = (e: React.MouseEvent, roomId: string) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/room/${roomId}`;
    navigator.clipboard.writeText(url);
    setCopyId(roomId);
    setTimeout(() => setCopyId(null), 2000);
  };

  return (
    <div className="p-6 sm:p-8 max-w-7xl mx-auto space-y-8 pb-24 lg:pb-10">
      {/* Header Section */}
      <section className="flex flex-col gap-6 border-b border-slate-200 pb-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="flex h-6 items-center rounded-full bg-blue-100 px-2 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
              Beta
            </span>
            <p className="text-sm font-semibold text-blue-600 uppercase tracking-widest">Multiplayer</p>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Team Rooms
          </h1>
          <p className="text-slate-500 text-sm max-w-md">
            Collaborate in real-time with live cursors, instant sync, and shared workspace.
          </p>
        </div>
        <div className="flex gap-3">
          <Link 
            href="/dashboard/team/create" 
            className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 shadow-xl shadow-blue-100 cursor-pointer"
          >
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
            New Space
          </Link>
        </div>
      </section>

      {/* Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearch} className="relative w-full sm:max-w-md">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by room code..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
          />
        </form>
        
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
          <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
          {rooms.length} Active Sessions
        </div>
      </div>

      {/* Rooms Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 rounded-3xl border border-slate-100 bg-slate-50 animate-pulse" />
          ))}
        </div>
      ) : rooms.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rooms.map((room) => (
            <div 
              key={room.id} 
              className="group relative flex flex-col rounded-[2rem] border border-slate-200 bg-white p-2 transition-all hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-50"
            >
              <Link 
                href={`/room/${room.id}`}
                className="flex flex-1 flex-col p-6 cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                    <Hash className="h-7 w-7" />
                  </div>
                  <button 
                    type="button"
                    onClick={(e) => handleInvite(e, room.id)}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-100 text-slate-400 transition hover:bg-slate-50 hover:text-blue-600 cursor-pointer"
                    title="Invite Team"
                  >
                    {copyId === room.id ? <Check className="h-4 w-4 text-emerald-500" /> : <Share2 className="h-4 w-4" />}
                  </button>
                </div>
                
                <div className="mt-8">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                      {room.name}
                    </h3>
                    <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                      #{room.roomCode}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="flex items-center gap-1.5 rounded-lg bg-slate-50 px-2.5 py-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider border border-slate-100">
                      <Users2 className="h-3 w-3" />
                      Up to {room.maxPlayers}
                    </span>
                    {room.passwordHash ? (
                      <span className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-600 uppercase tracking-wider border border-amber-100">
                        <Shield className="h-3 w-3" />
                        Private
                      </span>
                    ) : (
                      <span className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600 uppercase tracking-wider border border-emerald-100">
                        <ShieldOff className="h-3 w-3" />
                        Public
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-auto pt-8 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    <Calendar className="h-3 w-3" />
                    {new Date(room.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all transform group-hover:translate-x-1">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[3rem] border-2 border-dashed border-slate-200 bg-white py-24 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-slate-50 text-slate-300 mb-8">
            <Users className="h-10 w-10" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900">No rooms found</h3>
          <p className="mt-3 text-slate-500 max-w-sm mx-auto text-sm leading-relaxed">
            {searchQuery ? `No space found with code "${searchQuery}".` : "Enter a room code to join an existing session or create a new one."}
          </p>
          <div className="mt-10 flex gap-4">
            <button 
              onClick={() => loadRooms()}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 px-8 py-4 text-sm font-bold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
            >
              Clear Search
            </button>
            <Link 
              href="/dashboard/team/create" 
              className="inline-flex items-center gap-3 rounded-2xl bg-blue-600 px-8 py-4 text-sm font-bold text-white transition hover:bg-blue-700 shadow-2xl shadow-blue-100 cursor-pointer"
            >
              <Plus className="h-5 w-5" />
              Create Room
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
