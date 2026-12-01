"use client";

import { useCallback, useSyncExternalStore } from "react";

// Same-tab writes fire this so every component reading the key re-renders.
const EVENT = "nepse-swing:stored";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
};

// A string kept in localStorage and shared across components; storage can be blocked, so reads fall back.
export function useStored(key: string, fallback: string): [string, (v: string) => void] {
  const read = () => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  };
  const value = useSyncExternalStore(subscribe, read, () => fallback);
  const set = useCallback((v: string) => {
    try { localStorage.setItem(key, v); } catch {}
    window.dispatchEvent(new Event(EVENT));
  }, [key]);
  return [value, set];
}

// Whether the page has hydrated, so stored values that differ from the server render can show.
const noop = () => () => {};
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);
