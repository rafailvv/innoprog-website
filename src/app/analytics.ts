const METRIKA_COUNTER_ID = 110454081;
const PAGE_COUNTERS: Readonly<Record<string, number>> = {
  "/python-course": 97763313,
  "/cpp-developer-course": 114864136,
  "/data-science-course": 100414749,
  "/data-analyst-course": 114864143,
  "/children": 114864144,
};

type Goal = "application_success" | "contact_telegram" | "contact_whatsapp" | "contact_phone";
type Metrika = {
  (id: number, method: "init", options: { defer: true; accurateTrackBounce: true }): void;
  (id: number, method: "reachGoal" | "hit", value: string, parameters: Record<string, string>): void;
};
type MetrikaWindow = Window & { ym?: Metrika; innoprogPageCounters?: Set<number> };

function pageCounter(pathname: string) {
  return PAGE_COUNTERS[pathname.replace(/\/$/, "")];
}

function initPageCounter(id: number, ym: Metrika) {
  const metrika = window as MetrikaWindow;
  const initialized = metrika.innoprogPageCounters ??= new Set<number>();
  if (!initialized.has(id)) {
    ym(id, "init", { defer: true, accurateTrackBounce: true });
    initialized.add(id);
  }
}

export function trackScopedPageView(pathname: string, previousPath?: string) {
  const id = pageCounter(pathname);
  const ym = (window as MetrikaWindow).ym;
  if (!id || !ym) return;

  try {
    initPageCounter(id, ym);
    ym(id, "hit", window.location.href, {
      referer: previousPath ? window.location.origin + previousPath : document.referrer,
    });
  } catch { /* Analytics must not interrupt page navigation. */ }
}

const PENDING_APPLICATION_KEY = "innoprog:accepted-application";
const PENDING_APPLICATION_MAX_AGE = 5 * 60_000;

function reachGoal(goal: Goal, formId?: string, pagePath = window.location.pathname) {
  const parameters: Record<string, string> = {
    page_path: pagePath,
    audience: /^\/children(?:\/|$)/.test(pagePath) ? "children" : "adults",
  };
  // Never send contact details, form text, query parameters or full destination URLs.
  if (formId && /^[a-z0-9_-]{1,80}$/i.test(formId)) parameters.form_id = formId;
  try {
    const ym = (window as MetrikaWindow).ym;
    if (!ym) return;
    ym(METRIKA_COUNTER_ID, "reachGoal", goal, parameters);
    const id = pageCounter(pagePath);
    if (id) {
      initPageCounter(id, ym);
      ym(id, "reachGoal", goal, parameters);
    }
  } catch { /* Analytics must not interrupt navigation or successful applications. */ }
}

export function trackInlineApplicationSuccess(formId: string) {
  reachGoal("application_success", formId);
}

export function rememberApplicationSuccess(formId: string) {
  const pagePath = window.location.pathname;
  try {
    window.sessionStorage.setItem(PENDING_APPLICATION_KEY, JSON.stringify({
      formId,
      pagePath,
      acceptedAt: Date.now(),
    }));
  } catch {
    // Preserve the conversion if storage is disabled and cannot survive navigation.
    reachGoal("application_success", formId, pagePath);
  }
}

function trackConfirmationView(sourcePath: string) {
  try {
    const initialUrl = window.performance.getEntriesByType?.("navigation")[0]?.name;
    const { origin, pathname } = window.location;
    const ym = (window as MetrikaWindow).ym;
    if (!ym) return;
    const parameters = { referer: origin + sourcePath };
    // A full document load already sends the main counter's page view.
    if (initialUrl && new URL(initialUrl).pathname !== pathname) {
      ym(METRIKA_COUNTER_ID, "hit", origin + pathname, parameters);
    }

    const id = pageCounter(sourcePath);
    if (id) {
      initPageCounter(id, ym);
      ym(id, "hit", origin + pathname, parameters);
    }
  } catch { /* A failed page view must not prevent recording the accepted lead. */ }
}

export function trackApplicationConfirmation() {
  try {
    const pending = window.sessionStorage.getItem(PENDING_APPLICATION_KEY);
    if (!pending) return;
    window.sessionStorage.removeItem(PENDING_APPLICATION_KEY);

    const { formId, pagePath, acceptedAt } = JSON.parse(pending);
    const age = Date.now() - acceptedAt;
    if (typeof acceptedAt !== "number" || age < 0 || age > PENDING_APPLICATION_MAX_AGE ||
        typeof formId !== "string" || typeof pagePath !== "string" || !/^\/(?!\/)[^?#]*$/.test(pagePath)) return;
    trackConfirmationView(pagePath);
    reachGoal("application_success", formId, pagePath);
  } catch { /* Storage and analytics are optional. */ }
}

export function trackContactClick(href: string) {
  let url: URL;
  try { url = new URL(href, window.location.href); } catch { return; }
  if (url.protocol === "tel:") reachGoal("contact_phone");
  else if (url.protocol === "https:" && ["t.me", "telegram.me"].includes(url.hostname)) reachGoal("contact_telegram");
  else if (url.protocol === "https:" && ["wa.me", "api.whatsapp.com"].includes(url.hostname)) reachGoal("contact_whatsapp");
}
