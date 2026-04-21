import { useEffect, useState } from "react";
import { CheckCircle2, Loader2, Mail, RefreshCw, XCircle } from "lucide-react";
import { getConfigStatus, healthCheck, sendTestEmail } from "../api";
import { getSettings, setSettings } from "../lib/storage";

function StatusDot({ ok }) {
  return (
    <span
      className={[
        "inline-block w-2 h-2 rounded-full",
        ok ? "bg-green-400" : "bg-red-400",
      ].join(" ")}
    />
  );
}

function Row({ label, ok, hint }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-textMuted mt-0.5">{hint}</div>}
      </div>
      <div className="inline-flex items-center gap-2 text-sm">
        <StatusDot ok={ok} />
        <span className={ok ? "text-green-300" : "text-red-300"}>
          {ok ? "Configured" : "Missing"}
        </span>
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const [settings, _setSettings] = useState(() => getSettings());
  const [health, setHealth] = useState({ loading: true, ok: false, error: "" });
  const [config, setConfig] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [testTo, setTestTo] = useState(settings.testEmailTo || "");
  const [testState, setTestState] = useState({ loading: false, msg: "", ok: null });

  function updateSettings(patch) {
    const next = { ...settings, ...patch };
    _setSettings(next);
    setSettings(next);
  }

  async function refresh() {
    setRefreshing(true);
    setHealth({ loading: true, ok: false, error: "" });
    try {
      await healthCheck();
      setHealth({ loading: false, ok: true, error: "" });
    } catch (e) {
      setHealth({ loading: false, ok: false, error: e?.message || "Health failed" });
    }

    try {
      const st = await getConfigStatus();
      setConfig(st);
    } catch {
      setConfig(null);
    } finally {
      setRefreshing(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function onSendTestEmail() {
    setTestState({ loading: true, msg: "", ok: null });
    try {
      const res = await sendTestEmail(testTo);
      const ok = res?.status === "sent" || res?.status === "mocked";
      setTestState({
        loading: false,
        msg: res?.message || `Status: ${res?.status || "unknown"}`,
        ok,
      });
      updateSettings({ testEmailTo: testTo });
    } catch (e) {
      setTestState({ loading: false, msg: e?.message || "Failed", ok: false });
    }
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-semibold">Backend connection</div>
              <div className="mt-1 text-sm text-textMuted">
                Uses <span className="font-mono">VITE_API_URL</span> (defaults to{" "}
                <span className="font-mono">http://localhost:8000</span>).
              </div>
            </div>
            <button
              onClick={refresh}
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
              disabled={refreshing}
            >
              {refreshing ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <RefreshCw size={16} />
              )}
              Refresh
            </button>
          </div>

          <div className="mt-4 rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="text-xs font-semibold text-textMuted">Health</div>
            <div className="mt-2 flex items-center gap-2 text-sm">
              {health.loading ? (
                <>
                  <Loader2 size={16} className="animate-spin text-textMuted" />
                  <span className="text-textMuted">Checking…</span>
                </>
              ) : health.ok ? (
                <>
                  <CheckCircle2 size={16} className="text-green-400" />
                  <span className="text-green-300">Connected</span>
                </>
              ) : (
                <>
                  <XCircle size={16} className="text-red-400" />
                  <span className="text-red-300">Not reachable</span>
                </>
              )}
            </div>
            {!health.loading && !health.ok && (
              <div className="mt-2 text-xs text-textMuted">{health.error}</div>
            )}
          </div>
        </div>
      </section>

      <section className="lg:col-span-7 space-y-6">
        <div className="glass-panel rounded-2xl p-5">
          <div className="font-semibold">Provider configuration status</div>
          <p className="mt-1 text-sm text-textMuted">
            This reads from backend <span className="font-mono">/config/status</span>.
          </p>

          <div className="mt-4 space-y-2">
            <Row
              label="Groq (LLM)"
              ok={!!config?.groq_configured}
              hint="Set GROQ_API_KEY in backend/.env"
            />
            <Row
              label="Serper (search)"
              ok={!!config?.serper_configured}
              hint="Set SERPER_API_KEY in backend/.env"
            />
            <Row
              label="Hunter.io (email finding)"
              ok={!!config?.hunter_configured}
              hint="Set HUNTER_API_KEY in backend/.env"
            />
            <Row
              label="SMTP (sending)"
              ok={!!config?.smtp_configured}
              hint={`SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASSWORD (current: ${config?.smtp_host || "—"}:${config?.smtp_port || "—"})`}
            />
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="font-semibold">Send a test email</div>
          <p className="mt-1 text-sm text-textMuted">
            Uses backend <span className="font-mono">POST /email/test</span>.
          </p>

          <div className="mt-4 flex flex-col sm:flex-row gap-2">
            <input
              value={testTo}
              onChange={(e) => setTestTo(e.target.value)}
              placeholder="you@domain.com"
              className="flex-1 rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
            <button
              onClick={onSendTestEmail}
              disabled={testState.loading || !testTo.trim()}
              className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {testState.loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Mail size={16} />
              )}
              Send test
            </button>
          </div>

          {testState.ok !== null && (
            <div
              className={[
                "mt-3 rounded-xl border px-3 py-2 text-sm",
                testState.ok
                  ? "border-green-500/30 bg-green-500/10 text-green-200"
                  : "border-red-500/30 bg-red-500/10 text-red-200",
              ].join(" ")}
            >
              {testState.msg || (testState.ok ? "Sent" : "Failed")}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

