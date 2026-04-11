export default function Home() {
  return (
    <main className="min-h-screen bg-white px-6 py-10 text-slate-900 sm:px-10 lg:px-16">
      <section className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl flex-col justify-center gap-12 lg:flex-row lg:items-center lg:gap-16">
        <div className="max-w-2xl">
          <p className="inline-flex rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            Collaborative whiteboard project
          </p>
          <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">
            Draw, brainstorm, and build together on one shared board.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
            SyncWithCanvas helps teams collaborate in real time with a simple
            online whiteboard for sketching ideas, planning flows, and working
            visually from anywhere.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <a
              href="/dashboard"
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              Start Drawing
            </a>
            <a
              href="#preview"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              See how it works
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-6 text-sm text-slate-500">
            <span>Real-time collaboration</span>
            <span>Shared drawing space</span>
            <span>Built for teams</span>
          </div>
        </div>

        <div
          id="preview"
          className="w-full max-w-2xl rounded-[2rem] border border-slate-200 bg-slate-50 p-5 shadow-[0_30px_80px_rgba(15,23,42,0.08)]"
        >
          <div className="rounded-[1.5rem] bg-white p-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  Team Whiteboard
                </p>
                <p className="text-xs text-slate-500">
                  5 collaborators online
                </p>
              </div>
              <div className="flex -space-x-2">
                {["A", "N", "R", "+2"].map((item) => (
                  <span
                    key={item}
                    className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-xs font-semibold text-white"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-yellow-100 p-4">
                <p className="text-sm font-semibold text-slate-900">
                  Brainstorm ideas
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Capture notes, arrows, and quick sketches together.
                </p>
              </div>
              <div className="rounded-2xl bg-blue-600 p-4 text-white">
                <p className="text-sm font-semibold">Live cursors</p>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  Watch changes happen instantly as your team draws.
                </p>
              </div>
              <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-4 sm:col-span-2">
                <div className="h-40 rounded-xl bg-[linear-gradient(135deg,#eff6ff,#ffffff)] p-4">
                  <div className="flex h-full items-center justify-center rounded-xl border border-blue-100 bg-white/70 text-sm font-medium text-slate-500">
                    Shared canvas preview
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
