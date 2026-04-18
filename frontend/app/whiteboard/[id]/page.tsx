"use client";

import { use, useState, useEffect, useCallback, useRef } from "react";
import { Tldraw, Editor } from "tldraw";
import "tldraw/tldraw.css";
import Link from "next/link";
import { ChevronLeft, Loader2, Share2, Copy, Check, Save, AlertCircle } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";

type Board = {
  id: string;
  name: string;
  is_public: boolean;
  userId: number;
};

type BoardElement = {
  id: number;
  boardId: string;
  elementType: string;
  elementData: any;
  layerIndex: number;
  createdAt: string;
};

export default function WhiteboardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [board, setBoard] = useState<Board | null>(null);
  const [user, setUser] = useState<{ user_id: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [initialShapes, setInitialShapes] = useState<any[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [isCloning, setIsCloning] = useState(false);

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const editorRef = useRef<Editor | null>(null);
  const lastSavedDataRef = useRef<string>("");

  // Helper to get a stable string of all shapes
  const getShapesString = useCallback((editor: Editor) => {
    const allShapes = editor.store.allRecords()
      .filter((record: any) => record.typeName === 'shape')
      .map((shape: any) => {
        // We only care about the content, not tldraw's internal metadata if any
        // But usually, the whole shape object is what we save.
        return shape;
      })
      .sort((a: any, b: any) => {
        // Sort by ID to ensure a stable string representation
        if (a.id < b.id) return -1;
        if (a.id > b.id) return 1;
        return 0;
      });
    return JSON.stringify(allShapes);
  }, []);

  useEffect(() => {
    async function initBoard() {
      try {
        setIsLoading(true);
        setError("");

        const [boardRes, userRes] = await Promise.all([
          apiFetch(`/board/${id}`),
          apiFetch("/auth/me")
        ]);

        const boardData = await boardRes.json();
        const userData = await userRes.json();

        if (!boardRes.ok) {
          setError(boardData?.error || "Failed to load board");
          return;
        }
        setBoard(boardData.board);
        if (userRes.ok) setUser(userData.user);

        const elementsRes = await apiFetch(`/board/${id}/elements`);
        const elementsData = await elementsRes.json();

        if (elementsRes.ok && Array.isArray(elementsData.elements)) {
          const shapes = elementsData.elements.map((el: BoardElement) => el.elementData);
          setInitialShapes(shapes);
          // Create a stable string from the initial shapes
          // We'll do this properly once the editor is mounted to ensure consistency
        }
      } catch (err) {
        setError("Something went wrong while loading the board");
      } finally {
        setIsLoading(false);
      }
    }

    initBoard();
  }, [id]);

  // Handle browser tab closing/refreshing
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        // Modern browsers don't show this custom message but it's required for the prompt to trigger
        e.returnValue = "You have unsaved changes. Are you sure you want to leave?";
        return e.returnValue;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const isOwner = board && user && board.userId === user.user_id;

  const saveBoard = async () => {
    if (!editorRef.current || !isOwner || isSaving) return;

    const currentDataStr = getShapesString(editorRef.current);
    if (currentDataStr === lastSavedDataRef.current) {
      setHasUnsavedChanges(false);
      return;
    }

    setIsSaving(true);
    try {
      const allShapes = JSON.parse(currentDataStr);
      const elements = allShapes.map((shape: any, idx: number) => ({
        elementType: shape.type,
        elementData: shape,
        layerIndex: idx,
      }));

      const res = await apiFetch(`/board/${id}/elements`, {
        method: "POST",
        body: JSON.stringify({ elements }),
      });

      if (res.ok) {
        lastSavedDataRef.current = currentDataStr;
        setHasUnsavedChanges(false);
      }
    } catch (err) {
      console.error("Failed to save board", err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMount = useCallback((editor: Editor) => {
    editorRef.current = editor;

    if (initialShapes.length > 0) {
      editor.store.put(initialShapes);
    }

    // Set the initial reference point for changes
    lastSavedDataRef.current = getShapesString(editor);

    // If not owner, the board is read-only
    if (!isOwner) {
      editor.updateInstanceState({ isReadonly: true });
    }

    let debounceTimer: NodeJS.Timeout;

    const handleChange = (entry: any) => {
      if (!isOwner) return;

      // Optimisation: Only check for actual shape changes
      // This ignores camera moves, pointer moves, etc.
      const hasShapeChanges = Object.values(entry.changes.added).some((r: any) => r.typeName === 'shape') ||
        Object.values(entry.changes.updated).some(([_from, to]: any) => to.typeName === 'shape') ||
        Object.values(entry.changes.removed).some((r: any) => r.typeName === 'shape');

      if (!hasShapeChanges) return;

      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        const currentDataStr = getShapesString(editor);
        setHasUnsavedChanges(currentDataStr !== lastSavedDataRef.current);
      }, 500); // 500ms debounce
    };

    const unsubscribe = editor.store.listen(handleChange);

    return () => {
      unsubscribe();
      clearTimeout(debounceTimer);
    };
  }, [id, initialShapes, isOwner, getShapesString]);

  const handleBackClick = (e: React.MouseEvent) => {
    if (hasUnsavedChanges) {
      const confirmLeave = window.confirm("You have unsaved changes. Do you really want to leave?");
      if (!confirmLeave) {
        e.preventDefault();
      }
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setIsCopying(true);
    setTimeout(() => setIsCopying(false), 2000);
  };

  const handleClone = async () => {
    if (!board) return;
    setIsCloning(true);
    try {
      // 1. Create a new board with the same name
      const createRes = await apiFetch("/board/create", {
        method: "POST",
        body: JSON.stringify({
          name: `${board.name} (Copy)`,
          isPublic: false
        }),
      });
      const newBoard = await createRes.json();

      if (createRes.ok) {
        // 2. Copy elements to the new board
        const elements = initialShapes.map((shape, idx) => ({
          elementType: shape.type,
          elementData: shape,
          layerIndex: idx,
        }));

        await apiFetch(`/board/${newBoard.id}/elements`, {
          method: "POST",
          body: JSON.stringify({ elements }),
        });

        router.push(`/whiteboard/${newBoard.id}`);
      }
    } catch (err) {
      console.error("Failed to clone board", err);
    } finally {
      setIsCloning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          <p className="text-sm font-medium text-slate-500">Opening board...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Oops! Something went wrong</h2>
          <p className="mt-2 text-sm text-slate-500">{error}</p>
          <div className="mt-8">
            <Link href="/dashboard" className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700">
              Back to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-white">
      <header className="z-10 flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard"
            onClick={handleBackClick}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="h-4 w-px bg-slate-200" />
          <div>
            <h1 className="text-sm font-semibold text-slate-900">{board?.name}</h1>
            <div className="flex items-center gap-2">
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                {isOwner ? "Your Workspace" : "Shared Workspace (View Only)"}
              </p>
              {hasUnsavedChanges && (
                <span className="flex items-center gap-1 text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                  <AlertCircle className="h-2.5 w-2.5" />
                  Unsaved
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isOwner ? (
            <>
              <button
                onClick={saveBoard}
                disabled={!hasUnsavedChanges || isSaving}
                className={`flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold transition shadow-sm cursor-pointer ${hasUnsavedChanges
                    ? "bg-blue-600 text-white hover:bg-blue-700 shadow-blue-100"
                    : "bg-slate-50 text-slate-400 border border-slate-200"
                  }`}
              >
                {isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                {isSaving ? "Saving..." : "Save Changes"}
              </button>

              <button
                onClick={handleShare}
                className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-4 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 cursor-pointer"
              >
                {isCopying ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
                {isCopying ? "Link Copied" : "Share"}
              </button>
            </>
          ) : (
            <button
              onClick={handleClone}
              disabled={isCloning}
              className="flex h-9 items-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-400 cursor-pointer"
            >
              {isCloning ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Save to my workspace</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      <div className="relative flex-1">
        <div className="absolute inset-0">
          <Tldraw autoFocus onMount={handleMount} />
        </div>
      </div>
    </div>
  );
}
