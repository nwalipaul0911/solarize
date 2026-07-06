import { useEffect, useRef } from "react";
import {
  getAdConfig,
  isAdSlotConfigured,
  loadAdSenseScript,
  pushAdUnit,
  shouldShowAdPlaceholders,
  type AdPlacement,
} from "../lib/ads";

interface AdBannerProps {
  placement: AdPlacement;
  className?: string;
  format?: "auto" | "rectangle" | "horizontal" | "vertical";
}

const FORMAT_CLASS: Record<NonNullable<AdBannerProps["format"]>, string> = {
  auto: "block min-h-[90px]",
  horizontal: "block min-h-[90px]",
  rectangle: "block min-h-[250px]",
  vertical: "block min-h-[600px]",
};

const PLACEHOLDER_HEIGHT: Record<NonNullable<AdBannerProps["format"]>, string> = {
  auto: "min-h-[90px]",
  horizontal: "min-h-[90px]",
  rectangle: "min-h-[250px]",
  vertical: "min-h-[600px]",
};

function AdPlaceholder({
  placement,
  className = "",
  format = "auto",
}: AdBannerProps) {
  return (
    <div
      className={`flex ${PLACEHOLDER_HEIGHT[format]} flex-col items-center justify-center rounded-xl border border-dashed border-solar-500/40 bg-solar-500/5 px-4 py-4 text-center ${className}`}
    >
      <span className="text-[10px] font-semibold uppercase tracking-widest text-solar-500/80">
        Advertisement
      </span>
      <span className="mt-2 text-sm font-medium text-slate-400">
        Ad slot: {placement}
      </span>
      <span className="mt-1 max-w-xs text-xs text-slate-500">
        Placeholder — set{" "}
        <code className="text-solar-400">VITE_ADS_ENABLED=true</code> and your
        AdSense IDs in <code className="text-solar-400">.env</code> to go live
      </span>
    </div>
  );
}

export default function AdBanner({
  placement,
  className = "",
  format = "auto",
}: AdBannerProps) {
  const configured = isAdSlotConfigured(placement);
  const config = getAdConfig();
  const slotId = config.slots[placement];
  const pushed = useRef(false);

  useEffect(() => {
    if (!configured || pushed.current) return;

    let cancelled = false;

    loadAdSenseScript(config.publisherId)
      .then(() => {
        if (!cancelled) {
          pushAdUnit();
          pushed.current = true;
        }
      })
      .catch(() => {
        // Script blocked or failed
      });

    return () => {
      cancelled = true;
    };
  }, [configured, config.publisherId, slotId]);

  if (!configured) {
    if (!shouldShowAdPlaceholders()) return null;

    return (
      <AdPlaceholder
        placement={placement}
        className={className}
        format={format}
      />
    );
  }

  return (
    <div className={`ad-container overflow-hidden ${className}`}>
      <p className="mb-1 text-center text-[10px] uppercase tracking-wider text-slate-600">
        Advertisement
      </p>
      <ins
        className={`adsbygoogle w-full ${FORMAT_CLASS[format]}`}
        style={{ display: "block" }}
        data-ad-client={config.publisherId}
        data-ad-slot={slotId}
        data-ad-format={format === "auto" ? "auto" : undefined}
        data-full-width-responsive={format === "auto" ? "true" : undefined}
      />
    </div>
  );
}
