import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  getSettings,
  setSettings,
  getTemplates,
  setTemplates,
} from "../lib/storage";

export default function TemplatesPage() {
  const [settings, _setSettings] = useState(() => getSettings());
  const [templates, _setTemplates] = useState(() => getTemplates());
  const [name, setName] = useState("");

  function applyTemplate(t) {
    const next = {
      ...settings,
      icp: t.icp ?? settings.icp,
      product: t.product ?? "",
      value_prop: t.value_prop ?? "",
      tone: t.tone ?? "Friendly",
      cta: t.cta ?? "Book a quick call",
    };
    _setSettings(next);
    setSettings(next);
  }

  function addTemplate() {
    const trimmed = name.trim();
    if (!trimmed) return;
    const next = [
      {
        id: crypto.randomUUID(),
        name: trimmed,
        icp: settings.icp,
        product: settings.product,
        value_prop: settings.value_prop,
        tone: settings.tone,
        cta: settings.cta,
      },
      ...templates,
    ].slice(0, 25);
    _setTemplates(next);
    setTemplates(next);
    setName("");
  }

  function removeTemplate(id) {
    const next = templates.filter((t) => t.id !== id);
    _setTemplates(next);
    setTemplates(next);
  }

  return (
    <div className="grid lg:grid-cols-12 gap-6">
      <section className="lg:col-span-5">
        <div className="glass-panel rounded-2xl p-5">
          <div className="font-semibold">Save current ICP as template</div>
          <p className="mt-1 text-sm text-textMuted">
            Templates are stored locally in your browser.
          </p>

          <div className="mt-4">
            <label className="text-xs font-semibold text-textMuted">Template name</label>
            <div className="mt-1 flex gap-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Security SaaS (Series B)"
                className="flex-1 rounded-xl bg-surfaceLight/70 border border-white/10 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/40"
              />
              <button
                onClick={addTemplate}
                className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
              >
                <Plus size={16} />
                Add
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="text-xs font-semibold text-textMuted">Current ICP</div>
            <div className="mt-2 text-sm text-textMuted whitespace-pre-line">
              {settings.icp}
            </div>
            <div className="mt-3 grid gap-2 text-sm text-textMuted">
              <div>
                <span className="text-xs font-semibold text-textMuted">Product:</span>{" "}
                {settings.product || "—"}
              </div>
              <div>
                <span className="text-xs font-semibold text-textMuted">Value prop:</span>{" "}
                {settings.value_prop || "—"}
              </div>
              <div>
                <span className="text-xs font-semibold text-textMuted">Tone:</span>{" "}
                {settings.tone || "—"}
              </div>
              <div>
                <span className="text-xs font-semibold text-textMuted">CTA:</span>{" "}
                {settings.cta || "—"}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="lg:col-span-7">
        <div className="glass-panel rounded-2xl p-5">
          <div className="font-semibold">Templates</div>
          <div className="mt-4 space-y-2">
            {templates.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl bg-white/5 border border-white/10 p-4 flex items-start justify-between gap-3"
              >
                <div>
                  <div className="font-medium">{t.name}</div>
                  <div className="mt-1 text-sm text-textMuted whitespace-pre-line">
                    {t.icp}
                  </div>
                  <div className="mt-2 text-xs text-textMuted space-y-1">
                    <div>Product: {t.product || "—"}</div>
                    <div>Value prop: {t.value_prop || "—"}</div>
                    <div>Tone: {t.tone || "—"}</div>
                    <div>CTA: {t.cta || "—"}</div>
                  </div>
                  <button
                    onClick={() => applyTemplate(t)}
                    className="mt-3 rounded-xl bg-primary/20 border border-primary/30 px-3 py-2 text-sm font-medium"
                  >
                    Use this ICP
                  </button>
                </div>
                {t.id !== "default" && (
                  <button
                    onClick={() => removeTemplate(t.id)}
                    className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-textMuted hover:text-text transition inline-flex items-center gap-2"
                  >
                    <Trash2 size={16} />
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

