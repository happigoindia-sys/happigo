export interface WishlistItem {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  image: string;
  href: string;
  savedAt: string;
}

const STORAGE_KEY = "happigo_wishlist_v1";
const EVENT_NAME = "happigo:wishlist-changed";

export function getWishlist(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function isWishlisted(id: string): boolean {
  return getWishlist().some((item) => item.id === id);
}

export function toggleWishlistItem(item: Omit<WishlistItem, "savedAt">): boolean {
  if (typeof window === "undefined") return false;
  const current = getWishlist();
  const exists = current.some((x) => x.id === item.id);
  const next = exists
    ? current.filter((x) => x.id !== item.id)
    : [{ ...item, savedAt: new Date().toISOString() }, ...current];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  } catch {
    // ignore storage errors
  }
  return !exists;
}

export function removeWishlistItem(id: string): WishlistItem[] {
  if (typeof window === "undefined") return [];
  const next = getWishlist().filter((x) => x.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: next }));
  } catch {
    // ignore
  }
  return next;
}

export function subscribeWishlist(cb: (items: WishlistItem[]) => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => cb(getWishlist());
  window.addEventListener(EVENT_NAME, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT_NAME, handler);
    window.removeEventListener("storage", handler);
  };
}
