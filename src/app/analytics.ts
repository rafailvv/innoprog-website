const METRIKA_COUNTER_ID = 110454081;
type Goal = "application_success" | "contact_telegram" | "contact_whatsapp" | "contact_phone";
type MetrikaWindow = Window & { ym?: (id: number, method: string, goal: string, parameters: Record<string, string>) => void };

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
    (window as MetrikaWindow).ym?.(METRIKA_COUNTER_ID, "reachGoal", goal, parameters);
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
    // A full document load already sends a page view in the counter bootstrap.
    if (!initialUrl || new URL(initialUrl).pathname === pathname) return;

    (window as MetrikaWindow).ym?.(METRIKA_COUNTER_ID, "hit", origin + pathname, {
      referer: origin + sourcePath,
    });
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
