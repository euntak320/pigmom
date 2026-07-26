"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "danigo:favorites";
const FAV_EVENT = "danigo:favoritesChange";

type FavoriteItem = { id: number; name: string };

function parseFavorites(raw: string | null): FavoriteItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (v): v is FavoriteItem =>
        !!v && typeof v.id === "number" && typeof v.name === "string",
    );
  } catch {
    return [];
  }
}

function readFavorites(): FavoriteItem[] {
  return parseFavorites(window.localStorage.getItem(STORAGE_KEY));
}

function writeFavorites(items: FavoriteItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  // 같은 탭 안에서는 storage 이벤트가 안 뜨므로 직접 알려준다.
  window.dispatchEvent(new Event(FAV_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(FAV_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(FAV_EVENT, callback);
  };
}

let cachedRaw: string | null | undefined;
let cachedItems: FavoriteItem[] = [];

function getSnapshot(): FavoriteItem[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parseFavorites(raw);
  }
  return cachedItems;
}

const EMPTY: FavoriteItem[] = [];

function getServerSnapshot(): FavoriteItem[] {
  return EMPTY;
}

/** 찜한 학원 목록 — localStorage에 저장돼 로그인 없이도 유지된다. 최신 찜이 앞에 온다. */
export function useFavorites() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: number, name: string) => {
    const current = readFavorites();
    const next = current.some((item) => item.id === id)
      ? current.filter((item) => item.id !== id)
      : [{ id, name }, ...current];
    writeFavorites(next);
  }, []);

  return {
    items,
    ids: items.map((item) => item.id),
    toggle,
  };
}
