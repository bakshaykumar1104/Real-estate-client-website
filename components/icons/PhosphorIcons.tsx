import React from "react";

interface IconProps {
  size?: number;
  className?: string;
}

export function PhArrowRight({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <line x1="40" y1="128" x2="216" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="144 56 216 128 144 200" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhArrowUpRight({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <line x1="64" y1="192" x2="192" y2="64" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="88 64 192 64 192 168" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhCalendarCheck({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <rect x="40" y="40" width="176" height="176" rx="8" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="176" y1="24" x2="176" y2="56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="80" y1="24" x2="80" y2="56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="40" y1="88" x2="216" y2="88" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="92 152 116 176 164 128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhShieldCheck({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <path d="M216,112V56a8,8,0,0,0-8-8H48a8,8,0,0,0-8,8v56c0,96,88,120,88,120S216,208,216,112Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="88 136 112 160 168 104" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhMapPin({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <circle cx="128" cy="104" r="32" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M208,104c0,72-80,128-80,128S48,176,48,104a80,80,0,0,1,160,0Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhPhone({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <path d="M164.39,145.34a8,8,0,0,1,7.59-.69l47.16,21.13a8,8,0,0,1,4.8,8.3A48.33,48.33,0,0,1,176,216,136,136,0,0,1,40,80,48.33,48.33,0,0,1,81.92,32.06a8,8,0,0,1,8.3,4.8l21.13,47.2a8,8,0,0,1-.66,7.53L89.32,117a7.93,7.93,0,0,0-.54,7.81c8.27,16.93,25.77,34.22,42.75,42.41a7.92,7.92,0,0,0,7.83-.59Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhEnvelope({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <path d="M32,56H224a0,0,0,0,1,0,0V192a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V56A0,0,0,0,1,32,56Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polyline points="224 56 128 144 32 56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhBuildings({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <line x1="16" y1="216" x2="240" y2="216" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M144,216V40a8,8,0,0,0-8-8H40a8,8,0,0,0-8,8V216" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M224,216V104a8,8,0,0,0-8-8H144" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="64" y1="72" x2="96" y2="72" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="80" y1="136" x2="112" y2="136" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="64" y1="176" x2="96" y2="176" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="176" y1="136" x2="192" y2="136" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="176" y1="176" x2="192" y2="176" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhCompass({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <circle cx="128" cy="128" r="96" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <polygon points="176 80 148 148 80 176 108 108 176 80" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhCaretDown({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <polyline points="208 96 128 176 48 96" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhTranslate({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <polyline points="240 216 184 104 128 216" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="144" y1="184" x2="224" y2="184" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="96" y1="32" x2="96" y2="56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="32" y1="56" x2="160" y2="56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M128,56a96,96,0,0,1-96,96" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M69.47,88A96,96,0,0,0,160,152" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhX({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PhWhatsappLogo({ size = 18, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 256 256" fill="none" className={className} aria-hidden="true">
      <path d="M45.42,176.1A95.95,95.95,0,1,1,79.9,210.58l-36.84,12.28a8,8,0,0,1-10.12-10.12Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M152.06,138.87a8,8,0,0,1,7.39-.76l21.14,9.41a8,8,0,0,1,4.85,8.07,28.14,28.14,0,0,1-28,24.41A84,84,0,0,1,73.44,96a28.14,28.14,0,0,1,24.41-28,8,8,0,0,1,8.07,4.85l9.41,21.14a8,8,0,0,1-.76,7.39l-9.91,11.88a8,8,0,0,0-.69,8.42c6.13,11.94,16.58,22.39,28.52,28.52a8,8,0,0,0,8.42-.69Z" stroke="currentColor" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
