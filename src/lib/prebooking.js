import { useEffect, useState } from "react";

export const PREBOOKING_API_BASE = "https://jeewanjyoti-backend.smart.org.np";

// Public endpoint — no authentication required. Managed from Admin → Inputs.
const PREBOOKING_PUBLIC_URL = `${PREBOOKING_API_BASE}/api/prebooking/public/`;

export const toAbsolute = (url) =>
  url && url.startsWith("/") ? `${PREBOOKING_API_BASE}${url}` : url;

export const hostLabel = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

// Loads the admin-managed app links, QR codes and buy links.
export function usePrebookingInputs() {
  const [inputs, setInputs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(PREBOOKING_PUBLIC_URL);
        if (!res.ok) return;
        const record = await res.json();
        if (!cancelled && record && typeof record === "object" && record.is_active !== false) {
          setInputs(record);
        }
      } catch (e) {
        console.error("Prebooking inputs load error:", e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const buyLinks = [inputs?.buy_link1, inputs?.buy_link2, inputs?.buy_link3].filter(Boolean);
  return { inputs, loading, buyLinks };
}
