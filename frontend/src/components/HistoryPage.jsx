import { useMemo, useState } from "react";
import { Copy, Trash2 } from "lucide-react";
import { clearRuns, deleteRun, getRuns } from "../lib/storage";

function copyToClipboard(text) {
  if (!text) return;
  navigator.clipboard?.writeText(text).catch(() => {});
}

function formatDate(iso) {
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

export default function HistoryPage() {
  const [runs, setRuns] = useState(() => getRuns());
  const [activeId, setActiveId] = useState(runs[0]?.id || null);

  const active = useMemo(
    () => runs.find((r) => r.id === activeId) || null,
    [runs, activeId]
  );

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <section className="lg:col-span-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="font-semibold">Run history</div>
              <div className="text-sm text-textMuted">
                Stored locally in your browser.
              </div>
            </div>
            <button
              onClick={() => {
                setRuns(clearRuns());
                setActiveId(null);
              }}
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
              disabled={runs.length === 0}
            >
              <Trash2 size={16} />
              Clear
            </button>
          </div>

          <div className="mt-4 space-y-2">
            {runs.length === 0 && (
              <div className="rounded-xl bg-white/5 border border-white/10 px-3 py-3 text-sm text-textMuted">
                No runs yet. Go to <span className="text-text">Run</span> and
                execute the agent.
              </div>
            )}
            {runs.map((r) => {
              const active = r.id === activeId;
              return (
                <button
                  key={r.id}
                  onClick={() => setActiveId(r.id)}
                  className={[
                    "w-full text-left rounded-xl border px-3 py-3 transition",
                    active
                      ? "bg-primary/15 border-primary/30"
                      : "bg-white/5 border-white/10 hover:border-white/20",
                  ].join(" ")}
                >
                  <div className="text-xs text-textMuted">{formatDate(r.createdAt)}</div>
                  <div className="mt-0.5 font-medium">
                    {r.output?.target_company || r.input?.company || "Autonomous"}
                  </div>
                  <div className="mt-1 text-xs text-textMuted">
                    {r.input?.icp}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="lg:col-span-8">
        <div className="glass-panel rounded-2xl p-5">
          {!active && (
            <div className="text-sm text-textMuted">
              Select a run to view details.
            </div>
          )}

          {active && (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-textMuted">Created</div>
                  <div className="font-semibold">{formatDate(active.createdAt)}</div>
                  <div className="mt-1 text-sm text-textMuted break-all">
                    {active.output?.target_email || "—"}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      copyToClipboard(JSON.stringify(active.output, null, 2))
                    }
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                  >
                    <Copy size={16} />
                    Copy JSON
                  </button>
                  <button
                    onClick={() => {
                      setRuns(deleteRun(active.id));
                      setActiveId((prev) =>
                        prev === active.id ? null : prev
                      );
                    }}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xs font-semibold text-textMuted">Input</div>
                  <div className="mt-2 text-sm text-textMuted whitespace-pre-line">
                    {active.input?.icp}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="text-xs font-semibold text-textMuted">Target</div>
                  <div className="mt-2 text-sm">
                    <div className="font-semibold">
                      {active.output?.target_company || "—"}
                    </div>
                    <div className="text-textMuted break-all">
                      {active.output?.target_email || "—"}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="text-xs font-semibold text-textMuted">Email</div>
                  <button
                    onClick={() => copyToClipboard(active.output?.email)}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                  >
                    <Copy size={16} />
                    Copy
                  </button>
                </div>
                <pre className="mt-3 whitespace-pre-wrap text-sm text-textMuted leading-relaxed font-mono rounded-xl bg-black/20 border border-white/10 p-4 overflow-auto">
                  {active.output?.email || "—"}
                </pre>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

