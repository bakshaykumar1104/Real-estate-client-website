"use client";

import React, { useState } from "react";
import { usePathname } from "next/navigation";
import { AlertCircle, Check, Info, X } from "lucide-react";
import { usePlatform } from "@/components/providers/PlatformProvider";

export function ConsentAndDemoBanner() {
  const pathname = usePathname();
  const { isDemoMode, settings, t, analyticsConsented, setAnalyticsConsented } = usePlatform();
  const [demoDismissed, setDemoDismissed] = useState(false);
  const [consentDismissed, setConsentDismissed] = useState(false);

  const hasTrackingConfigured = Boolean(settings.meta_pixel_id || settings.ga_measurement_id);

  return (
    <>
      {isDemoMode && settings.enable_demo_banner && !demoDismissed && !pathname.startsWith("/admin") && (
        <div
          role="status"
          className="bg-[#123C32] text-white/95 border-b border-[#D9F36B]/35 px-4 py-2 text-xs font-ui"
        >
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#D9F36B] shrink-0" />
              <p>
                <strong className="text-[#D9F36B] uppercase tracking-wider mr-1.5">
                  {t("demo_badge")}:
                </strong>
                <span>{t("demo_banner")}</span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDemoDismissed(true)}
              aria-label="Dismiss demonstration notice"
              className="p-1 rounded hover:bg-white/10 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Non-obstructive privacy/tracking consent pill shown only when tracking IDs are configured and awaiting consent */}
      {hasTrackingConfigured && !analyticsConsented && !consentDismissed && (
        <div
          role="dialog"
          aria-label="Analytics consent"
          className="fixed bottom-4 left-4 z-50 max-w-sm bg-[#0B1512] text-white border border-[#D9F36B]/30 rounded-xl p-4 shadow-xl text-xs space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-[#D9F36B] shrink-0 mt-0.5" />
            <p className="text-white/85 leading-relaxed">
              Analytics &amp; campaign attribution pixels stay disabled unless you consent. Allow optional analytics?
            </p>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsented(false);
                setConsentDismissed(true);
              }}
              className="px-3 py-1.5 rounded-lg border border-white/20 text-white/80 hover:bg-white/10"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => {
                setAnalyticsConsented(true);
                setConsentDismissed(true);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D9F36B] text-[#0B1512] font-semibold"
            >
              <Check className="w-3.5 h-3.5" />
              Accept
            </button>
          </div>
        </div>
      )}
    </>
  );
}
