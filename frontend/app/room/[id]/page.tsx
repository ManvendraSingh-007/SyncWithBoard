"use client";

import { use, useState, useEffect, useCallback, useRef } from "react";
import { Tldraw, Editor, createTLStore, defaultShapeUtils } from "tldraw";
import "tldraw/tldraw.css";
import Link from "next/link";
import { ChevronLeft, Loader2, Share2, Users, Check, Lock, Shield, ArrowRight, XCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";

type Room = {
  id: string;
  name: string;
  maxPlayers: number;
  roomCode: string;
  createdBy: number;
};

export default function CollaborativeRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [room, setRoom] = useState<Room | null>(null);
  const [user, setUser] = useState<{user_id: number} | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function initRoom() {
      try {
        setIsLoading(true);
        const [roomRes, userRes] = await Promise.all([
          apiFetch(`/api/rooms/${id}`),
          apiFetch("/auth/me")
        ]);
        
        const roomData = await roomRes.json();
        const userData = await userRes.json();
        
        if (!roomRes.ok) {
          setError(roomData.error || "Room not found");
          return;
        }

        setRoom(roomData.room);
        setUser(userData.user);
        setIsPrivate(roomData.isPrivate);
        
        if (!roomData.isPrivate) {
          setIsAuthorized(true);
        }
      } catch (err) {
        setError("Failed to load room details");
      } finally {
        setIsLoading(false);
      }
    }
    initRoom();
  }, [id]);

  const handleRoomDelete = async () => {
    if (!confirm("Are you sure you want to close this room? All participants will be disconnected and all progress will be lost.")) return;
    
    setIsDeleting(true);
    try {
      const res = await apiFetch(`/api/rooms/${id}`, { method: "DELETE" });
      if (res.ok) {
        router.push("/dashboard/team");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to delete room");
      }
    } catch (err) {
      alert("Failed to delete room");
    } finally {
      setIsDeleting(false);
    }
  };

  const isOwner = room && user && room.createdBy === user.user_id;
  const [isCopying, setIsCopying] = useState(false);
  const [connectedCount, setConnectedCount] = useState(1);
  
  // Password protection state
  const [isPrivate, setIsPrivate] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const socketRef = useRef<WebSocket | null>(null);
  const editorRef = useRef<Editor | null>(null);

  useEffect(() => {
    async function initRoom() {
      try {
        setIsLoading(true);
        const res = await apiFetch(`/api/rooms/${id}`);
        const data = await res.json();
        
        if (!res.ok) {
          setError(data.error || "Room not found");
          return;
        }

        setRoom(data.room);
        setIsPrivate(data.isPrivate);
        
        // If public, we are authorized
        if (!data.isPrivate) {
          setIsAuthorized(true);
        }
      } catch (err) {
        setError("Failed to load room details");
      } finally {
        setIsLoading(false);
      }
    }
    initRoom();
  }, [id]);

  const handleVerifyPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setPasswordError("");
    try {
      const res = await apiFetch(`/api/rooms/${id}/verify`, {
        method: "POST",
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        setIsAuthorized(true);
      } else {
        const data = await res.json();
        setPasswordError(data.error || "Incorrect password");
      }
    } catch (err) {
      setPasswordError("Failed to verify password");
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (!isAuthorized) return;

    const wsUrl = `ws://localhost:8080/ws/${id}`;
    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      socket.send(JSON.stringify({ type: "connect", data: {} }));
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      if (message.type === "connect") {
        if (message.data && Object.keys(message.data).length > 0) {
            editorRef.current?.store.put(Object.values(message.data));
        }
      } else if (message.type === "presence") {
        setConnectedCount(message.data.count);
      } else if (message.type === "room_closed") {
        alert(message.data.message || "The host has closed this room.");
        router.push("/dashboard/team");
      } else if (message.type === "patch") {
        const patch = message.data;
        if (patch && patch.changes) {
          const { added, updated, removed } = patch.changes;
          editorRef.current?.store.mergeRemoteChanges(() => {
            if (added) editorRef.current?.store.put(Object.values(added));
            if (updated) {
              const toUpdate = Object.values(updated).map(([_from, to]: any) => to);
              editorRef.current?.store.put(toUpdate);
            }
            if (removed) editorRef.current?.store.remove(Object.keys(removed) as any);
          });
        }
      }
    };

    return () => {
      socket.close();
    };
  }, [id, isAuthorized]);

  const handleMount = useCallback((editor: Editor) => {
    editorRef.current = editor;
    
    const unsubscribe = editor.store.listen((entry) => {
      if (entry.source !== "user") return;

      const changes = {
        added: entry.changes.added,
        updated: entry.changes.updated,
        removed: entry.changes.removed,
      };

      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({
          type: "push",
          data: { changes }
        }));
      }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">Connecting to session...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Room Unavailable</h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <div className="mt-8">
            <Link href="/dashboard/team" className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              Back to Team Rooms
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isPrivate && !isAuthorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-10 shadow-2xl shadow-slate-200/50">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 mb-8 mx-auto">
            <Lock className="h-8 w-8" />
          </div>
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900">Private Room</h2>
            <p className="mt-2 text-sm text-slate-500">This collaborative session is password protected.</p>
          </div>

          <form onSubmit={handleVerifyPassword} className="mt-8 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Room Password</label>
              <div className="relative">
                <Shield className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input 
                  type="password" 
                  required
                  autoFocus
                  placeholder="••••••••" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-4 focus:ring-blue-50"
                />
              </div>
              {passwordError && <p className="text-xs font-semibold text-red-500 mt-1 px-1">{passwordError}</p>}
            </div>

            <button 
              type="submit"
              disabled={isVerifying || !password}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 text-sm font-bold text-white transition hover:bg-blue-700 shadow-xl shadow-blue-100 disabled:bg-slate-200 disabled:shadow-none cursor-pointer"
            >
              {isVerifying ? <Loader2 className="h-5 w-5 animate-spin" /> : "Access Room"}
              <ArrowRight className="h-4 w-4" />
            </button>
            
            <Link 
              href="/dashboard/team" 
              className="block text-center text-xs font-semibold text-slate-400 hover:text-blue-600 transition pt-2"
            >
              Cancel and go back
            </Link>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white text-slate-900">
      <header className="z-10 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/team" className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 cursor-pointer">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-slate-900">{room?.name}</h1>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500 uppercase tracking-tight">
                #{room?.roomCode}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                Live Session • {connectedCount} Online
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleShare}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
          >
            {isCopying ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Share2 className="h-3.5 w-3.5" />}
            Invite Team
          </button>

          {isOwner && (
            <button
              onClick={handleRoomDelete}
              disabled={isDeleting}
              className="flex h-9 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-600 transition hover:bg-rose-100 cursor-pointer disabled:opacity-50"
              title="Close and delete room for everyone"
            >
              {isDeleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <XCircle className="h-3.5 w-3.5" />}
              Close Room
            </button>
          )}
          
          <div className="flex -space-x-2 ml-2">
            {Array.from({ length: Math.min(connectedCount, 4) }).map((_, i) => (
              <div key={i} className="h-8 w-8 rounded-full border-2 border-white bg-blue-600 flex items-center justify-center text-[10px] font-bold text-white shadow-sm ring-1 ring-slate-100">
                {i === 0 ? "ME" : `P${i+1}`}
              </div>
            ))}
            {connectedCount > 4 && (
              <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 shadow-sm ring-1 ring-slate-100">
                +{connectedCount - 4}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="relative flex-1">
        <div className="absolute inset-0">
          <Tldraw 
            autoFocus 
            onMount={handleMount}
            inferDarkMode={false}
          />
        </div>
      </div>
    </div>
  );
}
