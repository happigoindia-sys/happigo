"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import {
  isWishlisted,
  toggleWishlistItem,
  subscribeWishlist,
  type WishlistItem,
} from "@/lib/wishlist";

export function WishlistHeartButton({
  item,
  className = "",
}: {
  item: Omit<WishlistItem, "savedAt">;
  className?: string;
}) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setSaved(isWishlisted(item.id));
    return subscribeWishlist((list) => {
      setSaved(list.some((x) => x.id === item.id));
    });
  }, [item.id]);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const nowSaved = toggleWishlistItem(item);
    setSaved(nowSaved);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={saved ? `Remove ${item.name} from wishlist` : `Save ${item.name} to wishlist`}
      title={saved ? "Saved in Wishlist" : "Save to Wishlist"}
      className={`flex h-8 w-8 items-center justify-center rounded-full bg-black/55 hover:bg-black/75 backdrop-blur-xs text-white transition cursor-pointer ${className}`}
    >
      <Heart
        className={`h-4 w-4 transition ${
          saved ? "fill-[#FF6A00] text-[#FF6A00] scale-110" : "text-white"
        }`}
      />
    </button>
  );
}
