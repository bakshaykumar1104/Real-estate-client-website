"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, Bookmark, Calendar, Heart, History, LogOut, MessageSquare, User } from "lucide-react";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { usePlatform } from "@/components/providers/PlatformProvider";
import type { LeadRecord, PublicPropertyDTO, SiteVisitRecord } from "@/types/domain";

export default function FavoritesPage() {
  const { favorites, recentlyViewedIds, user, setUser } = usePlatform();
  const [favoriteProperties, setFavoriteProperties] = useState<PublicPropertyDTO[]>([]);
  const [recentProperties, setRecentProperties] = useState<PublicPropertyDTO[]>([]);
  const [portalLeads, setPortalLeads] = useState<LeadRecord[]>([]);
  const [portalVisits, setPortalVisits] = useState<SiteVisitRecord[]>([]);
  const [savedSearches, setSavedSearches] = useState<
    Array<{ id: string; label: string; query_string: string; created_at: string }>
  >([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function syncPortal() {
      setError(null);
      try {
        const [favRes, recRes, portalRes] = await Promise.all([
          favorites.length > 0
            ? fetch(`/api/properties?ids=${encodeURIComponent(favorites.join(","))}`).then((r) => {
                if (!r.ok) throw new Error("Failed to load saved properties");
                return r.json();
              })
            : Promise.resolve({ items: [] }),
          recentlyViewedIds.length > 0
            ? fetch(`/api/properties?ids=${encodeURIComponent(recentlyViewedIds.join(","))}`).then((r) => {
                if (!r.ok) throw new Error("Failed to load recently viewed");
                return r.json();
              })
            : Promise.resolve({ items: [] }),
          user ? fetch("/api/customer/saved").then((r) => (r.ok ? r.json() : null)) : Promise.resolve(null),
        ]);
        if (!cancelled) {
          setFavoriteProperties(favRes.items || []);
          setRecentProperties(recRes.items || []);
          if (portalRes) {
            setPortalLeads(portalRes.leads || []);
            setPortalVisits(portalRes.visits || []);
            setSavedSearches(portalRes.saved?.saved_searches || []);
            setNotificationsEnabled(Boolean(portalRes.saved?.notifications_enabled ?? true));
          }
          setLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load your saved properties right now. Please try again.");
          setLoading(false);
        }
      }
    }
    syncPortal();
    return () => {
      cancelled = true;
    };
  }, [favorites, recentlyViewedIds, user]);

  async function toggleNotifications(nextVal: boolean) {
    const prev = notificationsEnabled;
    setNotificationsEnabled(nextVal);
    setError(null);
    setStatusMessage(null);
    if (user) {
      try {
        const res = await fetch("/api/customer/saved", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ notifications_enabled: nextVal }),
        });
        if (!res.ok) throw new Error("Update failed");
        setStatusMessage(nextVal ? "Property alerts enabled." : "Property alerts paused.");
      } catch {
        setNotificationsEnabled(prev);
        setError("Could not update notification preferences. Please try again.");
      }
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#123C32]/12 pb-6">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.2em] text-[#123C32] font-semibold">
            Personal Shortlist
          </p>
          <h1 className="font-editorial text-3xl sm:text-5xl font-semibold text-[#14251F] mt-1">
            Saved Properties &amp; Activity
          </h1>
          <p className="text-sm text-[#68766F] mt-2">
            Guest favorites and recently viewed listings stay saved on this device automatically. Sign in optionally to sync across sessions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 bg-white border border-[#123C32]/15 rounded-xl px-4 py-2.5">
              <User className="w-4 h-4 text-[#123C32]" />
              <div className="text-xs font-ui">
                <p className="font-semibold text-[#14251F]">{user.full_name}</p>
                <p className="text-[#68766F]">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 p-1.5 rounded-lg hover:bg-[#F3F0E6] text-[#68766F]"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/customer/login?redirect=/favorites"
              className="px-4 py-2.5 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold"
            >
              Optional Sign In to Sync
            </Link>
          )}
        </div>
      </div>

      {/* Feedback banners */}
      {error && (
        <div role="alert" className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs font-ui text-red-800">
          {error}
        </div>
      )}
      {statusMessage && (
        <div role="status" className="p-4 rounded-xl bg-[#123C32]/10 border border-[#123C32]/25 text-xs font-ui text-[#123C32] font-medium">
          {statusMessage}
        </div>
      )}

      {/* Saved Favorites Section */}
      <section className="space-y-5">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-[#D9F36B] fill-current" />
          <h2 className="font-editorial text-3xl font-semibold text-[#14251F]">
            Saved Properties ({favoriteProperties.length})
          </h2>
        </div>

        {loading ? (
          <div className="h-64 bg-white rounded-2xl border border-[#123C32]/10 animate-pulse" />
        ) : favoriteProperties.length === 0 ? (
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#68766F]">
              Tap the heart icon on any listing to build your shortlist without creating an account.
            </p>
            <Link
              href="/properties"
              className="inline-block px-5 py-2.5 rounded-xl bg-[#123C32] text-white font-ui text-xs font-semibold"
            >
              Explore Properties
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {favoriteProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Properties */}
      {recentProperties.length > 0 && (
        <section className="space-y-5 pt-6 border-t border-[#123C32]/10">
          <div className="flex items-center gap-2">
            <History className="w-5 h-5 text-[#123C32]" />
            <h2 className="font-editorial text-3xl font-semibold text-[#14251F]">
              Recently Viewed
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </section>
      )}

      {/* Optional Registered Customer Portal Modules */}
      {user && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 pt-8 border-t border-[#123C32]/12">
          {/* Saved Searches */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-editorial text-2xl font-semibold flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#D9F36B]" />
                Saved Searches
              </h3>
            </div>
            {savedSearches.length === 0 ? (
              <p className="text-xs text-[#68766F]">No saved searches yet.</p>
            ) : (
              <ul className="space-y-2.5 text-xs font-ui">
                {savedSearches.map((ss) => (
                  <li key={ss.id} className="p-3 rounded-xl bg-[#F3F0E6] flex items-center justify-between gap-2">
                    <span className="font-medium text-[#14251F]">{ss.label}</span>
                    <Link
                      href={`/properties?${ss.query_string}`}
                      className="text-[#123C32] font-semibold underline shrink-0"
                    >
                      Open
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            <label className="flex items-center justify-between gap-2 pt-3 border-t border-[#123C32]/10 text-xs font-ui cursor-pointer">
              <span className="inline-flex items-center gap-1.5 text-[#14251F]">
                <Bell className="w-3.5 h-3.5 text-[#123C32]" />
                Listing Update Notifications
              </span>
              <input
                type="checkbox"
                checked={notificationsEnabled}
                onChange={(e) => toggleNotifications(e.target.checked)}
                className="accent-[#123C32]"
              />
            </label>
          </div>

          {/* Enquiry History */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#D9F36B]" />
              Your Enquiries ({portalLeads.length})
            </h3>
            {portalLeads.length === 0 ? (
              <p className="text-xs text-[#68766F]">No enquiries submitted while signed in.</p>
            ) : (
              <ul className="space-y-2.5 text-xs font-ui">
                {portalLeads.map((l) => (
                  <li key={l.id} className="p-3 rounded-xl bg-[#F3F0E6] space-y-1">
                    <div className="flex justify-between font-semibold text-[#14251F]">
                      <span>{l.property_code || l.form_type}</span>
                      <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-white border border-[#123C32]/15">
                        {l.stage.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-[#68766F] line-clamp-2">{l.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Site Visit History */}
          <div className="bg-white border border-[#123C32]/12 rounded-2xl p-6 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#D9F36B]" />
              Site Visits ({portalVisits.length})
            </h3>
            {portalVisits.length === 0 ? (
              <p className="text-xs text-[#68766F]">No scheduled site visits yet.</p>
            ) : (
              <ul className="space-y-2.5 text-xs font-ui">
                {portalVisits.map((v) => (
                  <li key={v.id} className="p-3 rounded-xl bg-[#F3F0E6] space-y-1">
                    <div className="flex justify-between font-semibold text-[#14251F]">
                      <span>{v.property_code || "Consultation"}</span>
                      <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                        {v.status}
                      </span>
                    </div>
                    <p className="text-[#68766F]">
                      {v.preferred_date} at {v.preferred_time}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
