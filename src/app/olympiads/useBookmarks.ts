import { useCallback, useEffect, useRef, useState } from "react";
import { catalog } from "./catalog";

const key = "innoprog:olympiads";
const endpoint = "https://api.innoprog.ru/platform/session/olympiads";
const known = (ids: unknown) =>
  catalog.map((i) => i.slug).filter((id) => Array.isArray(ids) && ids.includes(id));
type Account = { scope: string; slugs: string[] };
type State = "loading" | "guest" | "account" | "unverified" | "error" | "memory";

async function request(change?: { scope: string; slug: string; saved: boolean }) {
  const res = await fetch(endpoint, {
    credentials: "include",
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
    ...(change
      ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) }
      : {}),
  });
  if (!change && [401, 403].includes(res.status)) return res.status;
  if (!res.ok) throw Error();
  const data: Account = await res.json();
  if (!data.scope || !Array.isArray(data.slugs)) throw Error();
  return data;
}

export function useBookmarks() {
  const [marks, save] = useState<string[]>([]);
  const [state, setState] = useState<State>("loading");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const scope = useRef("");
  const revision = useRef(0);
  const sync = useCallback(async () => {
    const version = ++revision.current;
    const platform = ["https://innoprog.ru", "https://www.innoprog.ru"].includes(location.origin);
    try {
      const result = platform ? await request() : 401;
      if (version !== revision.current) return;
      if (typeof result === "object") {
        scope.current = result.scope;
        save(known(result.slugs));
        setState("account");
      } else {
        scope.current = "";
        try {
          save(known(JSON.parse(localStorage.getItem(key) || "[]")));
          setState(result === 403 ? "unverified" : "guest");
        } catch {
          setState("memory");
        }
      }
    } catch {
      if (version !== revision.current) return;
      save([]);
      setState("error");
    }
  }, []);
  useEffect(() => {
    function refresh() {
      if (!document.hidden) void sync();
    }
    function storage(e: StorageEvent) {
      if (e.key === key && !scope.current) refresh();
    }
    refresh();
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("storage", storage);
    return () => {
      ++revision.current;
      window.removeEventListener("pageshow", refresh);
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("storage", storage);
    };
  }, [sync]);
  async function toggle(slug: string) {
    if (busy || state === "loading" || state === "error") return;
    const saved = !marks.includes(slug);
    setFailed(false);
    if (state === "account") {
      setBusy(true);
      const version = ++revision.current;
      try {
        const result = await request({ scope: scope.current, slug, saved });
        if (typeof result !== "object" || result.scope !== scope.current) throw Error();
        if (version === revision.current) save(known(result.slugs));
        else await sync();
      } catch {
        setFailed(true);
        await sync();
      } finally {
        setBusy(false);
      }
    } else {
      const ids = saved ? [...marks, slug] : marks.filter((v) => v !== slug);
      save(ids);
      try {
        localStorage.setItem(key, JSON.stringify(ids));
      } catch {
        setState("memory");
      }
    }
  }
  const message = {
    loading: "Загружаем избранное…",
    account: "Избранное в аккаунте INNOPROG",
    guest: "Избранное хранится в этом браузере",
    unverified: "Подтвердите вход в Платформу для синхронизации. Сейчас закладки сохраняются в браузере",
    error: "Избранное временно недоступно",
    memory: "Закладки доступны до перезагрузки страницы",
  }[state];
  return {
    marks,
    message,
    failed,
    state,
    sync,
    toggle,
    disabled: busy || state === "loading" || state === "error",
  };
}
