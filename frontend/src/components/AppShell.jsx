import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  FileText,
  Settings as SettingsIcon,
  Sparkles,
  Zap,
} from "lucide-react";
import RunPage from "./RunPage";
import HistoryPage from "./HistoryPage";
import TemplatesPage from "./TemplatesPage";
import SettingsPage from "./SettingsPage";

const TABS = [
  { id: "run", label: "Run", icon: Sparkles },
  { id: "history", label: "History", icon: Activity },
  { id: "templates", label: "Templates", icon: FileText },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

export default function AppShell() {
  const [tab, setTab] = useState("run");
  const Active = useMemo(() => {
    if (tab === "history") return HistoryPage;
    if (tab === "templates") return TemplatesPage;
    if (tab === "settings") return SettingsPage;
    return RunPage;
  }, [tab]);

  return (
    <div className="min-h-screen bg-background text-text selection:bg-primary/30">
      <header className="border-b border-white/5 bg-surface/60 backdrop-blur">
        <div className="mx-auto max-w-6xl px-5 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-gradient-to-r from-primary to-accent p-2 glow-primary">
              <Zap size={18} className="text-white" />
            </div>
            <div className="leading-tight">
              <div className="font-semibold tracking-wide">FireReach</div>
              <div className="text-xs text-textMuted">
                Autonomous Outreach Engine
              </div>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-xl bg-surfaceLight/60 border border-white/5 p-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = t.id === tab;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={[
                    "relative px-3 py-2 rounded-lg text-sm font-medium transition",
                    "flex items-center gap-2",
                    active ? "text-white" : "text-textMuted hover:text-text",
                  ].join(" ")}
                >
                  {active && (
                    <motion.span
                      layoutId="tab"
                      className="absolute inset-0 rounded-lg bg-white/10 border border-white/10"
                      transition={{ type: "spring", stiffness: 500, damping: 40 }}
                    />
                  )}
                  <span className="relative flex items-center gap-2">
                    <Icon size={16} />
                    <span className="hidden sm:inline">{t.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
        >
          <Active />
        </motion.div>
      </main>
    </div>
  );
}

