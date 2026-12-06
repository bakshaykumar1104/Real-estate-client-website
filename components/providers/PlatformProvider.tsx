"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { getTranslation, type TranslationKey } from "@/config/i18n";
import type { Language, SessionUser, WebsiteSettingsRecord } from "@/types/domain";

interface UtmAttribution {
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  landing_page: string | null;
  referral_source: string | null;
}

interface PlatformContextValue {
  lang: Language;
  setLang: (next: Language) => void;
  t: (key: TranslationKey) => string;
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  settings: WebsiteSettingsRecord;
  isDemoMode: boolean;

  favorites: string[];
  toggleFavorite: (propertyId: string) => void;
  isFavorite: (propertyId: string) => boolean;

  compareIds: string[];
  toggleCompare: (propertyId: string) => { added: boolean; limitReached?: boolean };
  removeFromCompare: (propertyId: string) => void;
  clearCompare: () => void;

  recentlyViewedIds: string[];
  markPropertyViewed: (propertyId: string) => void;

  attribution: UtmAttribution;
  analyticsConsented: boolean;
  setAnalyticsConsented: (consented: boolean) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const FAVORITES_KEY = "akg_favorites";
const COMPARE_KEY = "akg_compare";
const RECENT_KEY = "akg_recent_views";
const UTM_KEY = "akg_attribution";
const CONSENT_KEY = "akg_analytics_consent";

export function PlatformProvider({
  children,
  initialLang,
  initialUser,
  initialSettings,
  isDemoMode,
}: {
  children: React.ReactNode;
  initialLang: Language;
  initialUser: SessionUser | null;
  initialSettings: WebsiteSettingsRecord;
  isDemoMode: boolean;
}) {
  const [lang, setLangState] = useState<Language>(initialLang);
  const [user, setUser] = useState<SessionUser | null>(initialUser);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [analyticsConsented, setConsentState] = useState(false);
  const [attribution, setAttribution] = useState<UtmAttribution>({
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    landing_page: null,
    referral_source: null,
  });

  // Hydrate guest persistence cleanly after mount to prevent hydration mismatch
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const savedFav = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
        if (Array.isArray(savedFav)) setFavorites(savedFav);

        const savedCmp = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
        if (Array.isArray(savedCmp)) setCompareIds(savedCmp.slice(0, 4));

        const savedRecent = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
        if (Array.isArray(savedRecent)) setRecentlyViewedIds(savedRecent.slice(0, 8));

        const consentVal = localStorage.getItem(CONSENT_KEY);
        if (consentVal === "granted") setConsentState(true);

        const urlParams = new URLSearchParams(window.location.search);
        const existingAttr = sessionStorage.getItem(UTM_KEY);
        const parsedExisting = existingAttr ? (JSON.parse(existingAttr) as UtmAttribution) : null;
        const nextAttr: UtmAttribution = {
          utm_source: urlParams.get("utm_source") || parsedExisting?.utm_source || null,
          utm_medium: urlParams.get("utm_medium") || parsedExisting?.utm_medium || null,
          utm_campaign: urlParams.get("utm_campaign") || parsedExisting?.utm_campaign || null,
          landing_page: parsedExisting?.landing_page || window.location.pathname,
          referral_source: parsedExisting?.referral_source || (document.referrer || null),
        };
        sessionStorage.setItem(UTM_KEY, JSON.stringify(nextAttr));
        setAttribution(nextAttr);
      } catch {
        // Ignore storage restrictions
      }
    });
  }, []);

  // Synchronize logged-in customer favorites
  useEffect(() => {
    if (!user) return;
    fetch("/api/customer/saved")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.saved?.favorite_property_ids) {
          setFavorites((prev) => {
            const merged = Array.from(new Set([...prev, ...data.saved.favorite_property_ids]));
            localStorage.setItem(FAVORITES_KEY, JSON.stringify(merged));
            return merged;
          });
        }
      })
      .catch(() => {});
  }, [user]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    document.documentElement.lang = next;
    document.documentElement.setAttribute("data-lang", next);
    document.cookie = `akg_lang=${next}; path=/; max-age=31536000; SameSite=Lax`;
    try {
      localStorage.setItem("akg_lang", next);
    } catch {
      // Ignore
    }
  }, []);

  const t = useCallback((key: TranslationKey) => getTranslation(lang, key), [lang]);

  const toggleFavorite = useCallback(
    (propertyId: string) => {
      setFavorites((prev) => {
        const exists = prev.includes(propertyId);
        const next = exists ? prev.filter((id) => id !== propertyId) : [propertyId, ...prev];
        try {
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        if (user) {
          fetch("/api/customer/saved", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ favorite_property_ids: next }),
          }).catch(() => {});
        }
        return next;
      });
    },
    [user]
  );

  const isFavorite = useCallback((propertyId: string) => favorites.includes(propertyId), [favorites]);

  const toggleCompare = useCallback(
    (propertyId: string): { added: boolean; limitReached?: boolean } => {
      if (compareIds.includes(propertyId)) {
        const next = compareIds.filter((id) => id !== propertyId);
        setCompareIds(next);
        try {
          localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
        } catch {}
        return { added: false };
      }
      if (compareIds.length >= 4) {
        return { added: false, limitReached: true };
      }
      const next = [...compareIds, propertyId];
      setCompareIds(next);
      try {
        localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      } catch {}
      return { added: true };
    },
    [compareIds]
  );

  const removeFromCompare = useCallback((propertyId: string) => {
    setCompareIds((prev) => {
      const next = prev.filter((id) => id !== propertyId);
      try {
        localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    try {
      localStorage.setItem(COMPARE_KEY, "[]");
    } catch {}
  }, []);

  const markPropertyViewed = useCallback((propertyId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [propertyId, ...prev.filter((id) => id !== propertyId)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const setAnalyticsConsented = useCallback((consented: boolean) => {
    setConsentState(consented);
    try {
      localStorage.setItem(CONSENT_KEY, consented ? "granted" : "declined");
    } catch {}
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        lang,
        setLang,
        t,
        user,
        setUser,
        settings: initialSettings,
        isDemoMode,
        favorites,
        toggleFavorite,
        isFavorite,
        compareIds,
        toggleCompare,
        removeFromCompare,
        clearCompare,
        recentlyViewedIds,
        markPropertyViewed,
        attribution,
        analyticsConsented,
        setAnalyticsConsented,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform(): PlatformContextValue {
  const ctx = useContext(PlatformContext);
  if (!ctx) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return ctx;
}
