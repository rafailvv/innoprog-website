import { afterEach, describe, expect, it, vi } from "vitest";
import { PDF_STORAGE_KEYS, proxyPdf } from "./pdfProxy";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("PDF proxy", () => {
  it("streams an allowed range response with indexing protection", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("%", {
      status: 206,
      headers: {
        "Accept-Ranges": "bytes",
        "Content-Length": "1",
        "Content-Range": "bytes 0-0/121776",
        "Content-Type": "application/pdf",
      },
    }));

    const request = {
      headers: { get: (name: string) => name === "range" ? "bytes=0-0" : null } as Headers,
      method: "GET",
    } as Request;
    const response = await proxyPdf(request, PDF_STORAGE_KEYS.privacy);

    expect(response.status).toBe(206);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    expect(response.headers.get("x-robots-tag")).toBe("noindex, noarchive");
    expect(await response.text()).toBe("%");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://storage.yandexcloud.net/innoprog-documents/site-public/legal/privacy.pdf",
      expect.objectContaining({ headers: { Range: "bytes=0-0" }, method: "GET" }),
    );
  });

  it("does not expose files outside the generated public manifest", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const response = await proxyPdf(
      new Request("https://innoprog.ru/files/99/service.pdf"),
      "site-public/99/service.pdf",
    );

    expect(response.status).toBe(404);
    expect(response.headers.get("x-robots-tag")).toContain("noindex");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("does not cache the public offer between revisions", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("%PDF-", {
      status: 200,
      headers: { "Content-Type": "application/pdf" },
    }));

    const response = await proxyPdf(
      new Request("https://innoprog.ru/oferta"),
      PDF_STORAGE_KEYS.offer,
    );

    expect(response.headers.get("cache-control")).toBe("no-store, max-age=0, must-revalidate");
  });

  it("publishes separate adult and representative consent documents", () => {
    expect(PDF_STORAGE_KEYS.consent).toBe("site-public/legal/consent.pdf");
    expect(PDF_STORAGE_KEYS.representativeConsent).toBe(
      "site-public/legal/consent-representative.pdf",
    );
  });
});

describe("privacy document availability", () => {
  it("recovers from a storage connection timeout without losing range headers", async () => {
    const { GET } = await import("./privacy/route");
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new TypeError("fetch failed", { cause: { code: "ETIMEDOUT" } }))
      .mockResolvedValueOnce(new Response("%PDF-", { status: 206 }));
    const response = await GET(new Request("https://innoprog.ru/privacy", {
      headers: { Range: "bytes=0-4", "If-Range": '"version"' },
    }));
    expect(response.status).toBe(206);
    expect(await response.text()).toBe("%PDF-");
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1]).toEqual(fetchMock.mock.calls[0]);
  });

  it("stops after two failed requests and does not cache the error", async () => {
    const { HEAD } = await import("./privacy/route");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("fetch failed"));
    const response = await HEAD(new Request("https://innoprog.ru/privacy", { method: "HEAD" }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(response.status).toBe(503);
    expect(response.body).toBeNull();
    expect(response.headers.get("cache-control")).toContain("no-store");
  });

  it("does not retry or cache a missing document", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(null, { status: 404 }));
    const response = await proxyPdf(new Request("https://innoprog.ru/privacy"), PDF_STORAGE_KEYS.privacy);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toContain("no-store");
  });
});
