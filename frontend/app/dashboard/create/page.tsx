export default function DashboardCreatePage() {
  const drawings = [
    {
      title: "Landing Wireframe",
      tag: "Draft",
      updated: "2 min ago",
      color: "bg-amber-100",
    },
    {
      title: "Team Flow Map",
      tag: "Shared",
      updated: "12 min ago",
      color: "bg-blue-100",
    },
    {
      title: "Feedback Sketches",
      tag: "Review",
      updated: "30 min ago",
      color: "bg-emerald-100",
    },
    {
      title: "Untitled Canvas",
      tag: "New",
      updated: "Just now",
      color: "bg-rose-100",
    },
  ];

  const crudActions = ["Create", "Rename", "Duplicate", "Delete"];

  return (
    <div className="h-full">
      <section className="flex min-h-[calc(100vh-4rem)] flex-col border-b border-slate-200 bg-white">
        <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <p className="text-sm font-medium text-blue-700">Create Workspace</p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
              Manage your drawings and board
            </h1>
          </div>

          <div className="flex flex-wrap gap-2">
            {crudActions.map((action, index) => (
              <button
                key={action}
                type="button"
                className={`cursor-pointer rounded-xl px-4 py-2 text-sm font-medium transition ${
                  index === 0
                    ? "bg-blue-600 text-white hover:bg-blue-700"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {action}
              </button>
            ))}
          </div>
        </header>

        <div className="grid flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
          <aside className="border-r border-b border-slate-200 bg-white p-4 lg:border-b-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Your Drawings
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Recent boards and sketches
                </p>
              </div>
              <button
                type="button"
                className="cursor-pointer rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
              >
                New
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {drawings.map((drawing, index) => (
                <button
                  key={drawing.title}
                  type="button"
                  className={`flex w-full cursor-pointer items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                    index === 0
                      ? "border-blue-200 bg-blue-50"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <div className={`h-12 w-12 rounded-2xl ${drawing.color}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {drawing.title}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                      <span>{drawing.tag}</span>
                      <span className="h-1 w-1 rounded-full bg-slate-300" />
                      <span>{drawing.updated}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <section className="flex min-w-0 flex-col bg-white">
            <div className="border-slate-200 bg-white p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Markboard
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    A focused board preview for the selected drawing
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                    Guest mode
                  </span>
                  <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                    Auto layout
                  </span>
                </div>
              </div>

              <div className="mt-5 border border-dashed border-slate-200 bg-[linear-gradient(180deg,#ffffff,#f8fbff)] p-4 sm:p-6">
                <div className="grid min-h-[380px] gap-4 lg:grid-cols-[1.4fr_0.8fr]">
                  <div className="border border-slate-200 bg-white p-4">
                    <div className="grid h-full grid-cols-6 gap-3">
                      <div className="col-span-4 border border-amber-200 bg-amber-100 p-4">
                        <div className="h-4 w-24 rounded-full bg-amber-200" />
                        <div className="mt-3 h-20 border border-white/60 bg-white/60" />
                      </div>
                      <div className="col-span-2 border border-blue-200 bg-blue-100 p-4">
                        <div className="h-4 w-14 rounded-full bg-blue-200" />
                        <div className="mt-3 h-20 border border-white/60 bg-white/60" />
                      </div>
                      <div className="col-span-3 border border-slate-200 bg-slate-100 p-4">
                        <div className="h-4 w-20 rounded-full bg-slate-200" />
                        <div className="mt-3 h-24 border border-white/70 bg-white/70" />
                      </div>
                      <div className="col-span-3 border border-emerald-200 bg-emerald-100 p-4">
                        <div className="h-4 w-16 rounded-full bg-emerald-200" />
                        <div className="mt-3 h-24 border border-white/70 bg-white/70" />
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
                            Landing Wireframe
                          </p>
                        </div>
                        <div className="border border-slate-200 bg-white px-4 py-3">
                          <p className="text-xs text-slate-500">Last edit</p>
                          <p className="mt-1 text-sm font-medium text-slate-800">
                            Today, 10:42 AM
                          </p>
                        </div>
                        <div className="border border-slate-200 bg-white px-4 py-3">
                          <p className="text-xs text-slate-500">Access</p>
                          <p className="mt-1 text-sm font-medium text-slate-800">
                            Private draft
                          </p>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="cursor-pointer rounded-[1.25rem] bg-blue-600 px-4 py-4 text-left text-white transition hover:bg-blue-700"
                    >
                      <p className="text-sm font-semibold">Open full board</p>
                      <p className="mt-1 text-sm text-blue-100">
                        Continue editing this canvas
                      </p>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}
