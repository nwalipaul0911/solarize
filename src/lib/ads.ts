export type AdPlacement = "banner" | "content" | "footer";

export interface AdConfig {
  enabled: boolean;
  publisherId: string;
  slots: Record<AdPlacement, string>;
}

function readEnv(key: string): string {
  return import.meta.env[key]?.trim() ?? "";
}

export function getAdConfig(): AdConfig {
  const publisherId = readEnv("VITE_ADSENSE_PUBLISHER_ID");
  const enabled =
    readEnv("VITE_ADS_ENABLED") === "true" && publisherId.length > 0;

  return {
    enabled,
    publisherId,
    slots: {
      banner: readEnv("VITE_ADSENSE_SLOT_BANNER"),
      content: readEnv("VITE_ADSENSE_SLOT_CONTENT"),
      footer: readEnv("VITE_ADSENSE_SLOT_FOOTER"),
    },
  };
}

export function isAdSlotConfigured(placement: AdPlacement): boolean {
  const config = getAdConfig();
  return config.enabled && config.slots[placement].length > 0;
}

export function shouldShowAdPlaceholders(): boolean {
  return readEnv("VITE_ADS_SHOW_PLACEHOLDERS") === "true";
}

let scriptPromise: Promise<void> | null = null;

export function loadAdSenseScript(publisherId: string): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector(
      'script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]'
    );
    if (existing) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.async = true;
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisherId}`;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load AdSense script"));
    document.head.appendChild(script);
  });

  return scriptPromise;
}

export function pushAdUnit(): void {
  try {
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
  } catch {
    // Ad blockers or policy restrictions may throw
  }
}
