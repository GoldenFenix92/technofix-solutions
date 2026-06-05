"use client";
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";

export function useFavorites() {
  const { user, session } = useAuth();
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFavorites = useCallback(async () => {
    if (!user || !session?.access_token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/favorites", {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setFavorites(data.map((f: any) => f.product_id));
      }
    } catch { /* ignore */ }
    setLoading(false);
  }, [user, session]);

  const toggleFavorite = useCallback(async (productId: number) => {
    if (!user || !session?.access_token) return;
    const isFav = favorites.includes(productId);
    const res = await fetch("/api/favorites", {
      method: isFav ? "DELETE" : "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({ product_id: productId }),
    });
    if (res.ok) {
      setFavorites((prev) =>
        isFav ? prev.filter((id) => id !== productId) : [...prev, productId]
      );
    }
  }, [user, session, favorites]);

  useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

  return { favorites, loading, toggleFavorite, isFavorite: (id: number) => favorites.includes(id) };
}
