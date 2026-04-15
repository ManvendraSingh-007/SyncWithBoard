"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useRouter } from "next/navigation";

type Board = {
  id: string;
  name: string;
  description?: string | null;
  is_public: boolean;
  created_at: string;
  updated_at: string;
};

type ModalMode = "create" | "edit" | "delete" | null;

const formatDate = (value?: string): string => {
  if (!value) return "Just now";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Just now" : date.toLocaleString();
};

export default function DashboardCreatePage() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [selectedBoardId, setSelectedBoardId] = useState<string | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState<"private" | "public">("private");

  const [isLoadingBoards, setIsLoadingBoards] = useState(true);
  const [boardsError, setBoardsError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const router = useRouter();

  const selectedBoard = useMemo(
    () => boards.find((b) => b.id === selectedBoardId) ?? null,
    [boards, selectedBoardId]
  );

  const loadBoards = useCallback(async (signal: AbortSignal) => {
    try {
      setBoardsError("");
      const response = await apiFetch("/board/list", {
        signal,
        headers: { "Cache-Control": "no-cache" },
      });
      const data = await response.json().catch(() => null);
      if (signal.aborted) return;

      if (!response.ok) {
        setBoardsError(data?.error ?? "Unable to load boards");
        return;
      }

      const nextBoards: Board[] = Array.isArray(data?.boards) ? data.boards : [];
      setBoards(nextBoards);
      setSelectedBoardId((prevId) =>
        prevId && nextBoards.some((b) => b.id === prevId)
          ? prevId
          : (nextBoards[0]?.id ?? null)
      );
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setBoardsError("Unable to load boards");
    } finally {
      if (!signal.aborted) setIsLoadingBoards(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoadingBoards(true);
    loadBoards(controller.signal);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        setIsLoadingBoards(true);
        loadBoards(controller.signal);
      }
    };

    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        setIsLoadingBoards(true);
        loadBoards(controller.signal);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pageshow", handlePageShow);

    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, [loadBoards]);

  const resetForm = useCallback(() => {
    setName("");
    setDescription("");
    setVisibility("private");
    setSubmitError("");
  }, []);

  const openCreateModal = useCallback(() => {
    resetForm();
    setModalMode("create");
  }, [resetForm]);

  const openEditModal = useCallback(() => {
    if (!selectedBoard) return;
    setName(selectedBoard.name);
    setDescription(selectedBoard.description ?? "");
    setVisibility(selectedBoard.is_public ? "public" : "private");
    setSubmitError("");
    setModalMode("edit");
  }, [selectedBoard]);

  const openDeleteModal = useCallback(() => {
    setSubmitError("");
    setModalMode("delete");
  }, []);

  const closeModal = useCallback(() => setModalMode(null), []);

  const handleCreate = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await apiFetch("/board/create", {
        method: "POST",
        body: JSON.stringify({ name, description, isPublic: visibility === "public" }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSubmitError(data?.error ?? "Unable to create board");
        return;
      }

      const created: Board = {
        id: data.id,
        name: data.name,
        description: data.description ?? description,
        is_public: data.is_public ?? visibility === "public",
        created_at: data.created_at ?? new Date().toISOString(),
        updated_at: data.updated_at ?? new Date().toISOString(),
      };

      setBoards((prev) => [created, ...prev]);
      setSelectedBoardId(created.id);
      setModalMode(null);
      resetForm();
    } catch {
      setSubmitError("Something went wrong while creating the board");
    } finally {
      setIsSubmitting(false);
    }
  }, [name, description, visibility, resetForm]);

  const handleUpdate = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedBoard) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await apiFetch(`/board/${selectedBoard.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name, description, isPublic: visibility === "public" }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSubmitError(data?.error ?? "Unable to update board");
        return;
      }

      const updated: Board = {
        id: data.id,
        name: data.name,
        description: data.description ?? description,
        is_public: data.is_public ?? visibility === "public",
        created_at: data.created_at ?? selectedBoard.created_at,
        updated_at: data.updated_at ?? new Date().toISOString(),
      };

      setBoards((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      setModalMode(null);
    } catch {
      setSubmitError("Something went wrong while updating the board");
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedBoard, name, description, visibility]);

  const handleDelete = useCallback(async () => {
    if (!selectedBoard) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await apiFetch(`/board/${selectedBoard.id}`, { method: "DELETE" });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        setSubmitError(data?.error ?? "Unable to delete board");
        return;
      }

      setBoards((prev) => {
        const next = prev.filter((b) => b.id !== selectedBoard.id);
        setSelectedBoardId(next[0]?.id ?? null);
        return next;
      });
      setModalMode(null);
    } catch {
      setSubmitError("Something went wrong while deleting the board");
    } finally {
      setIsSubmitting(false);
    }
  }, [selectedBoard]);

  const handleOpenBoard = useCallback(() => {
    if (selectedBoard) router.push(`/whiteboard/${selectedBoard.id}`);
  }, [selectedBoard, router]);

  return (
    <>
      <div className="h-full">
        <section className="flex min-h-[calc(100vh-4rem)] flex-col border-b border-slate-200 bg-white">
          <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <p className="text-sm font-medium text-blue-700">Create Workspace</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                Manage your boards
              </h1>
            </div>

            <button
              type="button"
              onClick={openCreateModal}
              className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              Create
            </button>
          </header>

          <div className="grid flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
            <aside className="border-r border-b border-slate-200 bg-white p-4 lg:border-b-0">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">Your Drawings</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Boards you create will appear here
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="cursor-pointer rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                >
                  New
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {isLoadingBoards ? (
                  <div className="border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                    Loading your boards...
                  </div>
                ) : boardsError ? (
                  <div className="border border-rose-200 bg-rose-50 px-4 py-6 text-sm text-rose-700">
                    {boardsError}
                  </div>
                ) : boards.length ? (
                  boards.map((board) => {
                    const isSelected = (selectedBoard?.id ?? boards[0]?.id) === board.id;

                    return (
                      <button
                        key={board.id}
                        type="button"
                        onClick={() => setSelectedBoardId(board.id)}
                        className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 text-left transition ${
                          isSelected
                            ? "border-blue-200 bg-blue-50"
                            : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                          <Plus className="h-4 w-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {board.name}
                          </p>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <span>{board.is_public ? "Public" : "Private"}</span>
                            <span className="h-1 w-1 rounded-full bg-slate-300" />
                            <span>{formatDate(board.updated_at)}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="border border-dashed border-slate-200 bg-slate-50 px-4 py-6 text-sm text-slate-500">
                    No boards yet. Create your first one to get started.
                  </div>
                )}
              </div>
            </aside>

            <section className="flex min-w-0 flex-col bg-white">
              <div className="bg-white p-4 sm:p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Markboard</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {selectedBoard
                        ? "Overview of the currently selected board"
                        : "Create a board to see its details here"}
                    </p>
                  </div>

                  {selectedBoard ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={openEditModal}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={openDeleteModal}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 transition hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 border border-dashed border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-4 sm:p-6">
                  {selectedBoard ? (
                    <div className="grid min-h-[380px] gap-4 lg:grid-cols-[1.4fr_0.8fr]">
                      <div className="border border-slate-200 bg-white p-4">
                        <div className="flex h-full min-h-[320px] flex-col justify-between">
                          <div>
                            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">
                              Board preview
                            </p>
                            <h2 className="mt-3 text-2xl font-semibold text-slate-900">
                              {selectedBoard.name}
                            </h2>
                            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                              {selectedBoard.description?.trim()
                                ? selectedBoard.description
                                : "No description added yet for this board."}
                            </p>
                          </div>

                          <div className="grid gap-3 sm:grid-cols-3">
                            <div className="border border-slate-200 bg-slate-50 p-4">
                              <p className="text-xs text-slate-500">Visibility</p>
                              <p className="mt-2 text-sm font-medium text-slate-900">
                                {selectedBoard.is_public ? "Public" : "Private"}
                              </p>
                            </div>
                            <div className="border border-slate-200 bg-slate-50 p-4">
                              <p className="text-xs text-slate-500">Created</p>
                              <p className="mt-2 text-sm font-medium text-slate-900">
                                {formatDate(selectedBoard.created_at)}
                              </p>
                            </div>
                            <div className="border border-slate-200 bg-slate-50 p-4">
                              <p className="text-xs text-slate-500">Updated</p>
                              <p className="mt-2 text-sm font-medium text-slate-900">
                                {formatDate(selectedBoard.updated_at)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="grid gap-4">
                        <div className="border border-slate-200 bg-slate-50 p-4">
                          <p className="text-sm font-semibold text-slate-900">
                            Quick Details
                          </p>
                          <div className="mt-4 space-y-3">
                            <div className="border border-slate-200 bg-white px-4 py-3">
                              <p className="text-xs text-slate-500">Title</p>
                              <p className="mt-1 text-sm font-medium text-slate-800">
                                {selectedBoard.name}
                              </p>
                            </div>
                            <div className="border border-slate-200 bg-white px-4 py-3">
                              <p className="text-xs text-slate-500">Description</p>
                              <p className="mt-1 text-sm font-medium text-slate-800">
                                {selectedBoard.description?.trim() || "No description"}
                              </p>
                            </div>
                            <div className="border border-slate-200 bg-white px-4 py-3">
                              <p className="text-xs text-slate-500">Access</p>
                              <p className="mt-1 text-sm font-medium text-slate-800">
                                {selectedBoard.is_public ? "Public Board" : "Private Board"}
                              </p>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleOpenBoard}
                          disabled={!selectedBoard}
                          className="cursor-pointer bg-blue-600 px-4 py-4 text-left text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <p className="text-sm font-semibold">Open full board</p>
                          <p className="mt-1 text-sm text-blue-100">
                            Continue editing this board
                          </p>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex min-h-[380px] items-center justify-center border border-slate-200 bg-white px-6 text-center">
                      <div>
                        <p className="text-lg font-semibold text-slate-900">
                          No board selected
                        </p>
                        <p className="mt-2 text-sm text-slate-500">
                          Create a new board and it will appear here with real details.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>

      {(modalMode === "create" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 px-4 backdrop-blur-sm">
          <div className="w-full max-w-lg border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.2)]">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <p className="text-sm font-medium text-blue-700">
                  {modalMode === "create" ? "Create Board" : "Update Board"}
                </p>
                <h2 className="mt-1 text-xl font-semibold text-slate-900">
                  {modalMode === "create" ? "New whiteboard" : "Edit board details"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="cursor-pointer rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              className="space-y-5 p-5"
              onSubmit={modalMode === "create" ? handleCreate : handleUpdate}
            >
              <div>
                <label htmlFor="board-name" className="mb-2 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  id="board-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                  required
                />
              </div>

              <div>
                <label htmlFor="board-description" className="mb-2 block text-sm font-medium text-slate-700">
                  Description
                </label>
                <textarea
                  id="board-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-28 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500"
                />
              </div>

              <div>
                <p className="mb-2 block text-sm font-medium text-slate-700">Visibility</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <input
                      type="radio"
                      name="visibility"
                      value="private"
                      checked={visibility === "private"}
                      onChange={() => setVisibility("private")}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-900">Private</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Only you can access this board.
                      </p>
                    </div>
                  </label>
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
                    <input
                      type="radio"
                      name="visibility"
                      value="public"
                      checked={visibility === "public"}
                      onChange={() => setVisibility("public")}
                      className="mt-1"
                    />
                    <div>
                      <p className="text-sm font-medium text-slate-900">Public</p>
                      <p className="mt-1 text-xs text-slate-500">
                        Others can view this board.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {submitError && (
                <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {submitError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
                >
                  {isSubmitting
                    ? modalMode === "create" ? "Creating..." : "Saving..."
                    : modalMode === "create" ? "Create board" : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalMode === "delete" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/30 px-4 backdrop-blur-sm">
          <div className="w-full max-w-md border border-slate-200 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.2)]">
            <div className="border-b border-slate-200 px-5 py-4">
              <p className="text-sm font-medium text-rose-700">Delete Board</p>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">
                Delete this board?
              </h2>
            </div>

            <div className="space-y-4 p-5">
              <p className="text-sm leading-7 text-slate-500">
                This will permanently remove{" "}
                <span className="font-medium text-slate-900">{selectedBoard?.name}</span>.
                This action cannot be undone.
              </p>

              {submitError && (
                <div className="border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                  {submitError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={closeModal}
                  className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isSubmitting}
                  className="cursor-pointer rounded-xl bg-rose-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:bg-rose-400"
                >
                  {isSubmitting ? "Deleting..." : "Delete board"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}