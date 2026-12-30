import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "./api";
import type { PageMeta } from "./types";

export function useResource<T>(path: string) {
  const [result, setResult] = useState<{ path: string; data?: T; error?: string }>();
  const [version, setVersion] = useState(0);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    api<T>(path, { signal: controller.signal })
      .then((data) => setResult({ path, data }))
      .catch((error: Error) => {
        if (!controller.signal.aborted) setResult({ path, error: error.message });
      })
      .finally(() => {
        if (!controller.signal.aborted) setBusy(false);
      });
    return () => controller.abort();
  }, [path, version]);

  const current = result?.path === path ? result : undefined;
  return {
    data: current?.data,
    error: current?.error,
    busy: !current || busy,
    refresh() {
      setBusy(true);
      setVersion((value) => value + 1);
    },
  };
}

export function useFilters() {
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    window.history.replaceState(null, "", window.location.pathname + (next.size ? "?" + next : ""));
  }

  return { params, update };
}

export function useListing<T>(path: string) {
  const { params, update } = useFilters();
  const resource = useResource<{ data: T[]; meta: PageMeta }>(path + "?" + params.toString());

  return {
    ...resource,
    rows: resource.data?.data ?? [],
    meta: resource.data?.meta,
    params,
    update,
    onPage: (page: number) => update("page", String(page)),
  };
}
