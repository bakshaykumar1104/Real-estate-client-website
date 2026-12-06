"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { formatPhoneHref } from "@/config/brand";
import { isStaffRole } from "@/lib/auth/permissions";
import { usePlatform } from "@/components/providers/PlatformProvider";
import {
  PhArrowRight,
  PhPhone,
  PhTranslate,
  PhX,
} from "@/components/icons/PhosphorIcons";

export function SiteHeader() {
  const pathname = usePathname();
  const { lang, setLang, t, settings, favorites, compareIds, user } = usePlatform();
  const [openForPathname, setOpenForPathname] = useState<string | null>(null);
  const mobileOpen = openForPathname === pathname;

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenForPathname(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  const isHome = pathname === "/";

  const navLinks = [
    { href: "/properties", label: t("nav_properties") },
    { href: "/projects", label: t("nav_projects") },
    { href: "/locations", label: t("nav_locations") },
    { href: "/sell-property", label: t("nav_sell") },
    { href: "/home-loans", label: t("nav_loans") },
    { href: "/contact", label: t("nav_contact") },
  ];

  const mobileLinks = [
    ...navLinks,
    { href: "/blog", label: t("nav_guides") },
    { href: "/about", label: t("nav_about") },
    { href: "/favorites", label: `${t("nav_favorites")} (${favorites.length})` },
    { href: "/compare", label: `${t("nav_compare")} (${compareIds.length})` },
  ];

  return (
    <>
      <header
        className={`${
          isHome ? "sticky top-0 bg-[#000000] pt-4 pb-2" : "sticky top-4"
        } z-40 px-4 pointer-events-none`}
      >
        <div className="pointer-events-auto max-w-6xl mx-auto rounded-2xl bg-[#181818]/90 backdrop-blur-md border border-white/15 px-4 py-2 flex items-center justify-between gap-4 text-white">
          {/* Clickable Brand Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 shrink-0 min-w-0 rounded-lg py-1 px-1 transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:opacity-90 active:scale-[0.98]"
            aria-label={settings.brand_full_name}
          >
            <Image
              src="/images/ak-crest.webp"
              alt={settings.brand_full_name}
              width={44}
              height={26}
              priority
              className="h-7 w-auto object-contain shrink-0"
            />
            <span className="title-4 text-white whitespace-nowrap">
              {settings.brand_name}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`title-5 px-3 py-2 rounded-lg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] whitespace-nowrap ${
                    active
                      ? "bg-[#272727] text-[#D9F36B]"
                      : "text-white/80 hover:text-white hover:bg-[#272727]/60"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setLang(lang === "en" ? "te" : "en")}
              aria-label={lang === "en" ? "Switch language to Telugu" : "Switch language to English"}
              data-testid="language-toggle"
              className="button-xsm inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#272727] text-white hover:bg-[#313131] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] whitespace-nowrap"
            >
              <PhTranslate size={15} className="text-[#D9F36B] shrink-0" />
              <span>{lang === "en" ? "\u0C24\u0C46\u0C32\u0C41\u0C17\u0C41" : "English"}</span>
            </button>

            <Link
              href={user && isStaffRole(user.role) ? "/admin" : user ? "/favorites" : "/customer/login"}
              className="hidden sm:inline-flex button-xsm items-center gap-1.5 px-3 py-2 rounded-lg bg-[#D9F36B] text-[#000000] hover:opacity-90 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] whitespace-nowrap"
            >
              <span>
                {user && isStaffRole(user.role)
                  ? t("nav_admin")
                  : user
                    ? user.full_name.split(" ")[0]
                    : t("nav_login")}
              </span>
            </Link>

            {/* Animated Menu Toggle */}
            <button
              type="button"
              onClick={() => setOpenForPathname((prev) => (prev === pathname ? null : pathname))}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              className="lg:hidden relative w-10 h-10 rounded-lg bg-[#272727] hover:bg-[#313131] text-white flex items-center justify-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98]"
            >
              <span className="sr-only">{mobileOpen ? "Close menu" : "Open menu"}</span>
              <span className="relative w-5 h-4 flex flex-col justify-center items-center">
                <span
                  className={`block w-5 h-0.5 bg-white rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-1.5 rotate-0"
                  }`}
                />
                <span
                  className={`block w-5 h-0.5 bg-white rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? "-translate-y-0.5 -rotate-45" : "translate-y-1.5 rotate-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Menu Panel */}
      {mobileOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-0 z-50 bg-[#000000]/95 backdrop-blur-xl text-white flex flex-col justify-between p-6 overflow-y-auto"
        >
          <div className="flex items-center justify-between pb-4">
            <Link
              href="/"
              onClick={() => setOpenForPathname(null)}
              className="flex items-center gap-2"
            >
              <Image
                src="/images/ak-crest.webp"
                alt={settings.brand_full_name}
                width={44}
                height={26}
                className="h-7 w-auto object-contain"
              />
              <span className="title-3 text-white">{settings.brand_full_name}</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpenForPathname(null)}
              aria-label="Close navigation menu"
              className="w-10 h-10 rounded-lg bg-[#272727] text-white flex items-center justify-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
            >
              <PhX size={18} />
            </button>
          </div>

          <nav aria-label="Mobile navigation links" className="flex flex-col gap-2 py-4">
            {mobileLinks.map((item, idx) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              const delayMs = Math.min(idx * 60, 400);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpenForPathname(null)}
                  style={{ animationDelay: `${delayMs}ms` }}
                  className={`title-2 px-4 py-3 rounded-xl flex items-center justify-between transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    active
                      ? "bg-[#272727] text-[#D9F36B]"
                      : "bg-[#181818] text-white hover:bg-[#272727]"
                  }`}
                >
                  <span>{item.label}</span>
                  <PhArrowRight size={16} />
                </Link>
              );
            })}
          </nav>

          <div className="space-y-3 pt-4">
            <Link
              href="/contact#site-visit-form"
              onClick={() => setOpenForPathname(null)}
              className="button-md w-full py-2 px-3 rounded-xl bg-[#D9F36B] text-[#000000] flex items-center justify-center gap-2 min-h-[44px]"
            >
              <span>Schedule a Site Visit</span>
              <PhArrowRight size={16} />
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-2 caption-4 text-white/70">
              <span>{settings.office_address}</span>
              <a
                href={formatPhoneHref(settings.contact_phone)}
                className="inline-flex items-center gap-1.5 text-[#D9F36B]"
              >
                <PhPhone size={14} />
                <span>{settings.contact_phone}</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


