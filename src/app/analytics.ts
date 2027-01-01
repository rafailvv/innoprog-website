import { courseDirectionForPath, courseDirectionForThanks } from "./courseApplications";
import type { LeadEntry } from "./courseLeadEntries";
import type { CourseApplicationClick } from "./courseApplicationClicks";
import { courseMetrikaCounters } from "./courseMetrikaCounters";
import { FREE_COURSES_LINK } from "./courseNavigation";

const FREE_CATALOG_COUNTER_ID = 116718889;
const METRIKA_COUNTER_ID = 110454081;
type Goal = "free_practice_answer" | "application_success" | "contact_telegram" | "contact_whatsapp" | "contact_phone" | "contact_max" | "contact_email" | CourseApplicationClick;
type Metrika = {
  (id: number, method: "init", options: { defer: true; ssr: true; accurateTrackBounce: true }): void;
  (id: number, method: "destruct"): void;
  (id: number, method: "reachGoal" | "hit", value: string, parameters: Record<string, string>): void;
};
type MetrikaWindow = Window & { ym?: Metrika; innoprogPageCounters?: Set<number> };

function pageCounter(pathname: string) {
  const path = pathname.replace(/\/$/, "");
  if (path === "/children") return 114864144;
  const direction = courseDirectionForPath(path) ?? courseDirectionForThanks(path);
  return direction && courseMetrikaCounters[direction];
}

function initPageCounter(id: number, ym: Metrika) {
  const metrika = window as MetrikaWindow;
  const initialized = metrika.innoprogPageCounters ??= new Set<number>();
  if (!initialized.has(id)) {
    // Only the site-wide counter records Webvisor. Scoped views are explicit.
    ym(id, "init", { defer: true, ssr: true, accurateTrackBounce: true });
    initialized.add(id);
  }
}

export function trackScopedPageView(pathname: string, previousPath?: string) {
  const ym = (window as MetrikaWindow).ym;
  if (!ym) return;

  try {
    const { origin, href } = window.location;
    const referer = previousPath ? origin + previousPath : document.referrer;
    const path = pathname.replace(/\/$/, "");
    const freeCatalog = path === FREE_COURSES_LINK.href;
    const id = freeCatalog ? FREE_CATALOG_COUNTER_ID : pageCounter(path);
    // Confirmation views are sent separately with the accepted application.
    if (path !== "/application/success" && path !== "/thanks/children") {
      const active = (window as MetrikaWindow).innoprogPageCounters;
      active?.forEach(counter => {
        if (counter !== id) {
          ym(counter, "destruct");
          active.delete(counter);
        }
      });
      if (previousPath && !courseDirectionForThanks(path)) {
        ym(METRIKA_COUNTER_ID, "hit", freeCatalog ? origin + path : href, { referer });
      }
    }
    if (!id) return;

    initPageCounter(id, ym);
    const url = freeCatalog || courseDirectionForThanks(path) ? origin + path : href;
    ym(id, "hit", url, { referer });
  } catch { /* Analytics must not interrupt page navigation. */ }
}

const PENDING_APPLICATION_KEY = "innoprog:accepted-application";
const PENDING_APPLICATION_MAX_AGE = 5 * 60_000;

function reachGoal(goal: Goal, formId?: string, pagePath = window.location.pathname, entry?: string) {
  const parameters: Record<string, string> = {
    page_path: pagePath,
    audience: /^\/children(?:\/|$)/.test(pagePath) ? "children" : "adults",
  };
  // Never send contact details, form text, query parameters or full destination URLs.
  if (formId && /^[a-z0-9_-]{1,80}$/i.test(formId)) parameters.form_id = formId;
  if (entry && /^[a-z0-9-]{1,40}$/.test(entry)) parameters.lead_entry = entry;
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

export function trackCourseApplicationClick(goal: CourseApplicationClick | "free_practice_answer") {
  const path = window.location.pathname;
  if (courseDirectionForPath(path)) reachGoal(goal, undefined, path);
}

export function rememberApplicationSuccess(formId: string, pagePath = window.location.pathname, entry?: LeadEntry) {
  try {
    window.sessionStorage.setItem(PENDING_APPLICATION_KEY, JSON.stringify({
      formId,
      pagePath,
      entry,
      acceptedAt: Date.now(),
    }));
  } catch {
    // Preserve the conversion if storage is disabled and cannot survive navigation.
    reachGoal("application_success", formId, pagePath, entry);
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
    // Dedicated thank-you routes send their own scoped view.
    if (id && !courseDirectionForThanks(pathname)) {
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

    const { formId, pagePath, acceptedAt, entry } = JSON.parse(pending);
    const age = Date.now() - acceptedAt;
    if (typeof acceptedAt !== "number" || age < 0 || age > PENDING_APPLICATION_MAX_AGE ||
        typeof formId !== "string" || typeof pagePath !== "string" || !/^\/(?!\/)[^?#]*$/.test(pagePath)) return;
    trackConfirmationView(pagePath);
    reachGoal("application_success", formId, pagePath, typeof entry === "string" ? entry : undefined);
  } catch { /* Storage and analytics are optional. */ }
}

export function trackContactClick(href: string) {
  let url: URL;
  try { url = new URL(href, window.location.href); } catch { return; }
  if (url.protocol === "tel:") reachGoal("contact_phone");
  else if (url.protocol === "https:" && ["t.me", "telegram.me"].includes(url.hostname)) reachGoal("contact_telegram");
  else if (url.protocol === "mailto:") reachGoal("contact_email");
  else if (url.protocol === "https:" && ["wa.me", "api.whatsapp.com"].includes(url.hostname)) reachGoal("contact_whatsapp");
  else if (url.protocol === "https:" && url.hostname === "max.ru") reachGoal("contact_max");
}
