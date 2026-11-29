import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberApplicationSuccess, trackApplicationConfirmation, trackContactClick } from "./analytics";

describe("conversion tracking", () => {
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); window.sessionStorage.clear(); window.history.replaceState({}, "", "/"); });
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
    expect(ym).toHaveBeenCalledTimes(2);
    expect(ym).toHaveBeenNthCalledWith(1, 110454081, "hit", origin + "/application/success", {
      referer: origin + "/children/courses/python",
    });
    expect(ym).toHaveBeenCalledWith(110454081, "reachGoal", "application_success", { page_path: "/children/courses/python", audience: "children", form_id: "children-python" });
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
});
