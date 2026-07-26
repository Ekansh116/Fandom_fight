import { useEffect, useState } from "react";
import { supabase } from "@/lib/db";

const cache = new Map<string, { url: string; expires: number }>();
const inflight = new Map<string, Promise<string | null>>();
const TTL = 60 * 60 * 24 * 6; // 6 days
const RARITY_GRADIENT: Record<string, string> = {
  common: "linear-gradient(135deg,#4b5563,#9ca3af)",
  rare: "linear-gradient(135deg,#1e3a8a,#3b82f6)",
  epic: "linear-gradient(135deg,#4c1d95,#a855f7)",
  legendary: "linear-gradient(135deg,#78350f,#f59e0b)",
  mythic: "linear-gradient(135deg,#7f1d1d,#ef4444,#a855f7)",
};

export function rarityGradient(slug?: string | null) {
  return RARITY_GRADIENT[(slug ?? "common").toLowerCase()] ?? RARITY_GRADIENT.common;
}

export function isHttpUrl(v?: string | null) {
  return !!v && /^(https?:|data:|blob:)/.test(v);
}

export function useResolvedImage(image_url: string | null | undefined) {
  const [url, setUrl] = useState<string | null>(() => (isHttpUrl(image_url) ? image_url! : null));

  useEffect(() => {
    if (!image_url) { setUrl(null); return; }
    if (isHttpUrl(image_url)) { setUrl(image_url); return; }

    const key = image_url;
    const now = Date.now() / 1000;
    const hit = cache.get(key);
    if (hit && hit.expires > now + 60) { setUrl(hit.url); return; }

    let cancel = false;
    const p = inflight.get(key) ?? (async () => {
      const { data } = await supabase.storage.from("card-images").createSignedUrl(key, TTL);
      if (data?.signedUrl) {
        cache.set(key, { url: data.signedUrl, expires: now + TTL });
        return data.signedUrl;
      }
      return null;
    })();
    inflight.set(key, p);
    p.then((u) => { if (!cancel) setUrl(u); }).finally(() => inflight.delete(key));
    return () => { cancel = true; };
  }, [image_url]);

  return url;
}

export function collectionNumber(fandomSlug?: string | null, serial?: number | null) {
  const prefix = (fandomSlug ?? "fan").replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase() || "FAN";
  const n = String(serial ?? 0).padStart(3, "0");
  return `${prefix}-${n}`;
}
