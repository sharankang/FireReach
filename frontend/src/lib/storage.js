const KEY_PREFIX = "firereach:";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(`${KEY_PREFIX}${key}`);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(`${KEY_PREFIX}${key}`, JSON.stringify(value));
}

export function getSettings() {
  return readJson("settings", {
    mode: "autonomous", // "autonomous" | "manual"
    icp: "SaaS startups hiring backend engineers",
    company: "",
    domain: "",
    email: "",
    product: "",
    value_prop: "",
    tone: "Friendly",
    cta: "Book a quick call",
    testEmailTo: "",
  });
}

export function setSettings(next) {
  writeJson("settings", next);
}

export function getRuns() {
  return readJson("runs", []);
}

export function addRun(run) {
  const runs = getRuns();
  const next = [run, ...runs].slice(0, 50);
  writeJson("runs", next);
  return next;
}

export function deleteRun(id) {
  const runs = getRuns();
  const next = runs.filter((r) => r.id !== id);
  writeJson("runs", next);
  return next;
}

export function clearRuns() {
  writeJson("runs", []);
  return [];
}

export function getTemplates() {
  return readJson("templates", [
    {
      id: "default",
      name: "Default SDR",
      icp: "SaaS startups hiring backend engineers",
      product: "",
      value_prop: "",
      tone: "Friendly",
      cta: "Book a quick call",
    },
  ]);
}

export function setTemplates(next) {
  writeJson("templates", next);
}

