import { afterEach, describe, expect, it, vi } from "vitest";
import { courseApplicationClick } from "./courseApplicationClicks";
import { rememberApplicationSuccess, trackApplicationConfirmation, trackContactClick, trackCourseApplicationClick, trackScopedPageView } from "./analytics";

describe("conversion tracking", () => {
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); window.sessionStorage.clear(); Reflect.deleteProperty(window, "innoprogPageCounters"); window.history.replaceState({}, "", "/"); });
  it("records the confirmation view and conversion once after client navigation, excluding query data", () => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    const origin = window.location.origin;
    vi.stubGlobal("performance", { getEntriesByType: () => [{ name: origin + "/children/courses/python?utm_source=ad" }] });
    window.history.replaceState({}, "", "/children/courses/python?email=private@example.test");
    rememberApplicationSuccess("children-python");
    expect(ym).not.toHaveBeenCalled();
    window.history.replaceState({}, "", "/application/success?type=trial");
    trackApplicationConfirmation();
    trackApplicationConfirmation();
    const confirmation = origin + "/application/success";
    const sourcePath = "/children/courses/python";
    const hit = { referer: origin + sourcePath };
    const accepted = { page_path: sourcePath, audience: "children", form_id: "children-python" };
    expect(ym.mock.calls).toEqual([
      [110454081, "hit", confirmation, hit],
      [114864343, "init", { defer: true, ssr: true, accurateTrackBounce: true }],
      [114864343, "hit", confirmation, hit],
      [110454081, "reachGoal", "application_success", accepted],
      [114864343, "reachGoal", "application_success", accepted],
    ]);
  });
  it("uses the automatic view on full navigation and still records the confirmed lead", () => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    vi.stubGlobal("performance", {
      getEntriesByType: () => [{ name: window.location.origin + "/application/success?type=enrollment" }],
    });
    rememberApplicationSuccess("free-module");
    window.history.replaceState({}, "", "/application/success?type=enrollment");
    trackApplicationConfirmation();
    expect(ym.mock.calls.map(call => call[1])).toEqual(["reachGoal"]);
  });
  it("counts only the intended contact hosts without sending destination details", () => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    for (const href of ["https://t.me/innoprog_admin?start=private", "https://wa.me/79934099057?text=private", "tel:+79586067980", "https://t.me.example.test/", "/application"]) trackContactClick(href);
    expect(ym.mock.calls.map(call => call[2])).toEqual(["contact_telegram", "contact_whatsapp", "contact_phone"]);
    for (const call of ym.mock.calls) expect(call[3]).toEqual({ page_path: "/", audience: "adults" });
  });
  it("does not count a direct visit to the confirmation page", () => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    window.history.replaceState({}, "", "/application/success?type=trial");
    trackApplicationConfirmation();
    expect(ym).not.toHaveBeenCalled();
  });
  it("keeps the conversion when storage is blocked", () => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    rememberApplicationSuccess("application-page");
    trackApplicationConfirmation();
    expect(ym).toHaveBeenCalledExactlyOnceWith(110454081, "reachGoal", "application_success", {
      page_path: "/", audience: "adults", form_id: "application-page",
    });
  });
  it.each([
    ["/python-course", 97763313], ["/cpp-developer-course", 114864136],
    ["/data-science-course", 100414749], ["/data-analyst-course", 114864143],
    ["/children", 114864144],
  ])("routes page views, contacts and confirmed applications from %s to only its scoped counter", (path, id) => {
    const ym = vi.fn(); vi.stubGlobal("ym", ym);
    const origin = window.location.origin;
    vi.stubGlobal("performance", { getEntriesByType: () => [{ name: origin + path }] });
    window.history.replaceState({}, "", path + "?utm_source=ads");
    trackScopedPageView(path, "/");
    trackContactClick("https://t.me/innoprog_admin");
    rememberApplicationSuccess("test-form");
    window.history.replaceState({}, "", "/application/success?type=trial");
    trackScopedPageView("/application/success", path);
    trackApplicationConfirmation();
    trackApplicationConfirmation();
    expect(ym.mock.calls.filter(call => call[0] !== 110454081)).toEqual([
      [id, "init", { defer: true, ssr: true, accurateTrackBounce: true }],
      [id, "hit", origin + path + "?utm_source=ads", { referer: origin + "/" }],
      [id, "reachGoal", "contact_telegram", { page_path: path, audience: path === "/children" ? "children" : "adults" }],
      [id, "hit", origin + "/application/success", { referer: origin + path }],
      [id, "reachGoal", "application_success", { page_path: path, audience: path === "/children" ? "children" : "adults", form_id: "test-form" }],
    ]);
  });

  it("sends a CTA click, a single clean thank-you view and a confirmed lead to the owning course counter", () => {
    const ym = vi.fn();
    vi.stubGlobal("ym", ym);
    const origin = window.location.origin;
    const source = "/python-course";
    const destination = "/thanks/python";
    vi.stubGlobal("performance", { getEntriesByType: () => [{ name: origin + source }] });
    window.history.replaceState({}, "", source);
    trackScopedPageView(source);

    const trial = document.createElement("a");
    trial.dataset.courseTrialSection = "";
    const label = trial.appendChild(document.createElement("span"));
    const goal = courseApplicationClick(label);
    expect(goal).toBe("cta_trial_section");
    if (goal) trackCourseApplicationClick(goal);
    expect(ym).not.toHaveBeenCalledWith(97763313, "reachGoal", "application_success", expect.anything());

    rememberApplicationSuccess("test-form", source, "trial-section");
    window.history.replaceState({}, "", destination + "?type=trial&_ym_debug=1");
    trackApplicationConfirmation();
    trackScopedPageView(destination, source);
    expect(ym.mock.calls.filter(call => call[1] === "hit" && call[2] === origin + destination))
      .toEqual([
        [110454081, "hit", origin + destination, { referer: origin + source }],
        [97763313, "hit", origin + destination, { referer: origin + source }],
      ]);
    expect(ym).toHaveBeenCalledWith(97763313, "reachGoal", "cta_trial_section", { page_path: source, audience: "adults" });
    expect(ym).toHaveBeenCalledWith(97763313, "reachGoal", "application_success", { page_path: source, audience: "adults", form_id: "test-form", lead_entry: "trial-section" });
    expect(ym.mock.calls.map(call => call[0])).not.toContain(114864136);
  });

  it("switches from tariffs to the catalog, a starter and home without leaking counters", () => {
    const ym = vi.fn();
    vi.stubGlobal("ym", ym);
    const paths = ["/tariffs/data-science-course", "/free-courses", "/free-courses/python-start", "/"];
    paths.forEach((path, i) => {
      history.replaceState({}, "", path);
      trackScopedPageView(path, paths[i - 1]);
    });
    expect(ym.mock.calls.map(([id, method]) => [id, method])).toEqual([
      [100414749, "init"], [100414749, "hit"], [100414749, "destruct"],
      [110454081, "hit"], [116718889, "init"], [116718889, "hit"], [116718889, "destruct"],
      [110454081, "hit"], [115030278, "init"], [115030278, "hit"], [115030278, "destruct"],
      [110454081, "hit"],
    ]);
  });

  it.each(["", "https://external.test/python-course", location.origin + "/python-course"])(
    "counts catalog visits independently of the referrer %s", referer => {
      const ym = vi.fn();
      vi.stubGlobal("ym", ym);
      vi.spyOn(document, "referrer", "get").mockReturnValue(referer);
      history.replaceState({}, "", "/free-courses/?utm_source=test");
      trackScopedPageView("/free-courses/");
      expect(ym.mock.calls).toEqual([
        [116718889, "init", { defer: true, ssr: true, accurateTrackBounce: true }],
        [116718889, "hit", location.origin + "/free-courses", { referer }],
      ]);
    },
  );

  it.each([["oge", 114864350], ["ege", 114864352]] as const)("isolates %s", (exam, id) => {
    const ym = vi.fn();
    vi.stubGlobal("ym", ym);
    const path = "/children/courses/" + exam + "-informatics";
    history.replaceState({}, "", path);
    trackScopedPageView(path);
    expect(ym.mock.calls.map(call => call[0])).toEqual([id, id]);
  });

});

describe("starter landing conversions", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    sessionStorage.clear();
    Reflect.deleteProperty(window, "innoprogPageCounters");
    history.replaceState({}, "", "/");
  });
  it.each([
    ["python-start", 115030278], ["sql-start", 115030281],
    ["analytics-start", 115030280], ["data-science-start", 115030279],
  ] as const)("isolates %s clicks, views and accepted applications", async (slug, id) => {
    const { applicationSuccessHref } = await import("./applicationSuccess");
    const path = "/free-courses/" + slug;
    const thanks = applicationSuccessHref("trial", path);
    expect(thanks).toBe("/thanks/" + slug);
    const ym = vi.fn();
    vi.stubGlobal("ym", ym);
    history.replaceState({}, "", path);
    trackScopedPageView(path);
    trackCourseApplicationClick("cta_free_start");
    trackCourseApplicationClick("free_practice_answer");
    expect(ym.mock.calls.flat()).not.toContain("application_success");
    rememberApplicationSuccess("site-trial-application");
    history.replaceState({}, "", thanks);
    trackScopedPageView(thanks, path);
    trackApplicationConfirmation();
    trackApplicationConfirmation();
    const scoped = ym.mock.calls.filter(([counter]) => counter !== 110454081);
    expect(new Set(scoped.map(([counter]) => counter))).toEqual(new Set([id]));
    expect(scoped.filter(([, method]) => method === "hit").map(call => call[2])).toEqual([location.origin + path, location.origin + thanks]);
    expect(scoped.filter(([, method]) => method === "reachGoal").map(call => call[2])).toEqual(["cta_free_start", "free_practice_answer", "application_success"]);
  });
});
