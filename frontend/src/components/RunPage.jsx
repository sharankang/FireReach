import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Copy,
  Loader2,
  Mail,
  Sparkles,
  Target,
} from "lucide-react";
import { runAgent, suggestCompanies } from "../api";
import { addRun, getSettings, setSettings } from "../lib/storage";

function copyToClipboard(text) {
  if (!text) return;
  navigator.clipboard?.writeText(text).catch(() => {});
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/5 border border-white/10 px-2.5 py-1 text-xs text-textMuted">
      {children}
    </span>
  );
}

export default function RunPage() {
  const [settings, _setSettings] = useState(() => getSettings());
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [companyOptions, setCompanyOptions] = useState([]);
  const [companyLoading, setCompanyLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);

  const autonomous = settings.mode === "autonomous";

  const stages = useMemo(
    () =>
      autonomous
        ? [
            "Finding matching companies…",
            "Discovering a reachable lead…",
            "Harvesting live signals…",
            "Writing research brief…",
            "Drafting and sending email…",
          ]
        : ["Harvesting live signals…", "Writing research brief…", "Drafting email…"],
    [autonomous]
  );

  function updateSettings(patch) {
    const next = { ...settings, ...patch };
    _setSettings(next);
    setSettings(next);
  }

  async function onSuggestCompanies() {
    setError("");
    setCompanyLoading(true);
    setCompanyOptions([]);
    setSelectedCompany(null);
    try {
      const list = await suggestCompanies(settings.icp);
      setCompanyOptions(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err?.message || "Failed to suggest companies.");
    } finally {
      setCompanyLoading(false);
    }
  }

  async function onRun(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);

    let idx = 0;
    setStage(stages[0]);
    const timer = setInterval(() => {
      idx = Math.min(idx + 1, stages.length - 1);
      setStage(stages[idx]);
    }, 6500);

    try {
      const chosen = autonomous ? selectedCompany : null;
      const payload = {
        icp: settings.icp,
        company: autonomous ? chosen?.name || null : settings.company || null,
        domain: autonomous ? chosen?.domain || null : settings.domain || null,
        email: autonomous ? null : settings.email || null,
        product: settings.product || null,
        value_prop: settings.value_prop || null,
        tone: settings.tone || null,
        cta: settings.cta || null,
      };

      if (autonomous && !payload.company) {
        throw new Error("Pick a company first (Autonomous mode).");
      }

      const data = await runAgent(payload);
      setResult(data);
      addRun({
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        mode: settings.mode,
        input: payload,
        output: data,
      });
    } catch (err) {
      setError(err?.message || "Failed to run agent.");
    } finally {
      clearInterval(timer);
      setLoading(false);
      setStage("");
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <section className="lg:col-span-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Target size={16} className="text-primary" />
                <h2 className="font-semibold">Run outreach</h2>
              </div>
              <p className="mt-1 text-sm text-textMuted">
                Autonomous mode can find the company + lead email for you.
              </p>
            </div>
            <Pill>{autonomous ? "Autonomous" : "Manual"}</Pill>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={() => updateSettings({ mode: "autonomous" })}
              className={[
                "rounded-xl px-3 py-2 text-sm font-medium border transition",
                autonomous
                  ? "bg-primary/20 border-primary/30 text-text"
                  : "bg-white/5 border-white/10 text-textMuted hover:text-text",
              ].join(" ")}
            >
              Autonomous
            </button>
            <button
              onClick={() => updateSettings({ mode: "manual" })}
              className={[
                "rounded-xl px-3 py-2 text-sm font-medium border transition",
                !autonomous
                  ? "bg-primary/20 border-primary/30 text-text"
                  : "bg-white/5 border-white/10 text-textMuted hover:text-text",
              ].join(" ")}
            >
              Manual
            </button>
          </div>

          <form onSubmit={onRun} className="mt-4 space-y-4">
            <div>
              <label className="text-xs font-semibold text-textMuted">ICP</label>
              <textarea
                rows={5}
                value={settings.icp}
                onChange={(e) => updateSettings({ icp: e.target.value })}
                className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                placeholder="Describe your ideal customer profile…"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-textMuted">Product</label>
                <input
                  value={settings.product}
                  onChange={(e) => updateSettings({ product: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="e.g. FireReach"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-textMuted">Tone</label>
                <select
                  value={settings.tone}
                  onChange={(e) => updateSettings({ tone: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option>Friendly</option>
                  <option>Direct</option>
                  <option>Formal</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-textMuted">Value proposition</label>
                <input
                  value={settings.value_prop}
                  onChange={(e) => updateSettings({ value_prop: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="e.g. Reduce cold email bounces by using verified decision-maker emails"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-textMuted">CTA</label>
                <input
                  value={settings.cta}
                  onChange={(e) => updateSettings({ cta: e.target.value })}
                  className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                  placeholder="e.g. Open to a 15-min chat next week?"
                />
              </div>
            </div>

            {autonomous && (
              <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold text-textMuted">
                      Step 1: pick a company
                    </div>
                    <div className="text-sm text-textMuted">
                      Generate 4–5 suggestions from your ICP, then choose one.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={onSuggestCompanies}
                    disabled={companyLoading || !settings.icp?.trim()}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition disabled:opacity-60"
                  >
                    {companyLoading ? "Loading…" : "Suggest"}
                  </button>
                </div>

                {companyOptions.length > 0 && (
                  <div className="mt-3 grid gap-2">
                    {companyOptions.map((c) => {
                      const active =
                        selectedCompany?.name === c.name &&
                        selectedCompany?.domain === c.domain;
                      return (
                        <button
                          key={`${c.name}:${c.domain}`}
                          type="button"
                          onClick={() => setSelectedCompany(c)}
                          className={[
                            "text-left rounded-xl border px-3 py-2 transition",
                            active
                              ? "bg-primary/15 border-primary/30"
                              : "bg-white/5 border-white/10 hover:border-white/20",
                          ].join(" ")}
                        >
                          <div className="font-medium">{c.name}</div>
                          <div className="text-xs text-textMuted">{c.domain}</div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {!autonomous && (
              <>
                <div>
                  <label className="text-xs font-semibold text-textMuted">Company</label>
                  <input
                    value={settings.company}
                    onChange={(e) => updateSettings({ company: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="e.g. Stripe"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-textMuted">Domain (optional)</label>
                  <input
                    value={settings.domain}
                    onChange={(e) => updateSettings({ domain: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="e.g. stripe.com"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-textMuted">
                    Target email
                  </label>
                  <input
                    value={settings.email}
                    onChange={(e) => updateSettings({ email: e.target.value })}
                    className="mt-1 w-full rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
                    placeholder="e.g. jane@company.com"
                  />
                </div>
              </>
            )}

            <button
              disabled={
                loading ||
                !settings.icp?.trim() ||
                (autonomous && !selectedCompany)
              }
              className="w-full rounded-xl bg-gradient-to-r from-primary to-accent px-4 py-3 font-semibold text-sm glow-accent disabled:opacity-60"
            >
              {loading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin" />
                  {stage || "Running…"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <Sparkles size={16} />
                  Run agent
                </span>
              )}
            </button>

            {error && (
              <div className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-sm">
                {error}
              </div>
            )}
          </form>
        </div>
      </section>

      <section className="lg:col-span-8 space-y-6">
        {!result && !loading && (
          <div className="glass-panel rounded-2xl p-10 text-center">
            <div className="mx-auto w-fit rounded-2xl bg-white/5 border border-white/10 p-3">
              <Mail size={22} className="text-textMuted" />
            </div>
            <div className="mt-4 font-semibold">Ready when you are</div>
            <p className="mt-1 text-sm text-textMuted">
              Run the agent to harvest live signals, write research, and draft outreach.
            </p>
          </div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-xs text-textMuted">Target</div>
                  <div className="mt-1 text-lg font-semibold">
                    {result.target_company || "—"}
                  </div>
                  <div className="mt-1 text-sm text-textMuted break-all">
                    {result.target_email || "—"}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-2 text-xs text-textMuted">
                    <BadgeCheck size={14} className="text-green-400" />
                    Workflow complete
                  </div>
                </div>

                <button
                  onClick={() => {
                    const payload = JSON.stringify(result, null, 2);
                    copyToClipboard(payload);
                  }}
                  className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                >
                  <Copy size={16} />
                  Copy JSON
                </button>
              </div>

              <div className="mt-5">
                <div className="text-xs font-semibold text-textMuted">Signals</div>
                <ul className="mt-2 space-y-2 text-sm">
                  {(result.signals || []).map((s, i) => (
                    <li
                      key={i}
                      className="rounded-xl bg-white/5 border border-white/10 px-3 py-2"
                    >
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">Research brief</div>
                <button
                  onClick={() => copyToClipboard(result.research)}
                  className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                >
                  <Copy size={16} />
                  Copy
                </button>
              </div>
              <div className="mt-3 whitespace-pre-line text-sm text-textMuted leading-relaxed">
                {result.research || "—"}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">Generated email</div>
                <button
                  onClick={() => copyToClipboard(result.email)}
                  className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                >
                  <Copy size={16} />
                  Copy
                </button>
              </div>
              <pre className="mt-3 whitespace-pre-wrap text-sm text-textMuted leading-relaxed font-mono rounded-xl bg-black/20 border border-white/10 p-4 overflow-auto">
                {result.email || "—"}
              </pre>
            </div>
          </motion.div>
        )}
      </section>
    </div>
  );
}

