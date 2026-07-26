"use client";

import { useCallback, useSyncExternalStore } from "react";
import { MAX_COMPARE, toggleCompareId } from "./compare";

const STORAGE_KEY = "danigo:compareCart";
const CART_EVENT = "danigo:compareCartChange";

type CompareItem = { id: number; name: string };

function parseCart(raw: string | null): CompareItem[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (v): v is CompareItem =>
        !!v && typeof v.id === "number" && typeof v.name === "string",
    );
  } catch {
    return [];
  }
}

function readCart(): CompareItem[] {
  return parseCart(window.localStorage.getItem(STORAGE_KEY));
}

function writeCart(items: CompareItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  // 같은 탭 안에서는 storage 이벤트가 안 뜨므로 직접 알려준다.
  window.dispatchEvent(new Event(CART_EVENT));
}

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CART_EVENT, callback);
  };
}

let cachedRaw: string | null | undefined;
let cachedItems: CompareItem[] = [];

function getSnapshot(): CompareItem[] {
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedItems = parseCart(raw);
  }
  return cachedItems;
}

const EMPTY_CART: CompareItem[] = [];

function getServerSnapshot(): CompareItem[] {
  return EMPTY_CART;
}

/** 비교함 선택 상태 — localStorage에 저장돼 페이지 이동(목록 ↔ 상세) 간에도 유지된다. */
export function useCompareCart() {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: number, name: string) => {
    const current = readCart();
    const nextIds = toggleCompareId(
      current.map((item) => item.id),
      id,
    );
    const next = nextIds.map(
      (nid) => current.find((item) => item.id === nid) ?? { id: nid, name },
    );
    writeCart(next);
  }, []);

  return {
    ids: items.map((item) => item.id),
    names: items.map((item) => item.name),
    toggle,
    max: MAX_COMPARE,
  };
}
