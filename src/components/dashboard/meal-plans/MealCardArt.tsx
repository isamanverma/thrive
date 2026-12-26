"use client";

import type { MealTypeCapitalized } from "./types";

import React, { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

type ArtVariant = "dosa" | "bowl" | "sandwich" | "plate" | "snack";

function pickArtVariant(
  title: string,
  mealType: MealTypeCapitalized,
): ArtVariant {
  const text = title.toLowerCase();

  if (/dosa|idli|vada|uttapam|pancake|crepe|poha|upma/.test(text)) {
    return "dosa";
  }
  if (/oat|porridge|smoothie|yogurt|granola|bowl|coffee|cereal/.test(text)) {
    return "bowl";
  }
  if (/sandwich|toast|burger|wrap|roll|panini/.test(text)) {
    return "sandwich";
  }
  if (/salad|fruit|berry|nuts|snack|cookie|biscuit|chips/.test(text)) {
    return "snack";
  }
  if (/curry|rice|dal|roti|paneer|chicken|thali|meal|steak|fish/.test(text)) {
    return "plate";
  }

  switch (mealType) {
    case "Breakfast":
      return "bowl";
    case "Snack":
      return "snack";
    case "Lunch":
    case "Dinner":
    default:
      return "plate";
  }
}

const CLIENT_VISUAL_TTL_MS = 30 * 60 * 1000;
const clientVisualCache = new Map<
  string,
  { ts: number; url: string | null }
>();
const clientVisualInFlight = new Map<string, Promise<string | null>>();

async function requestMealVisual(entryId: string): Promise<string | null> {
  const cached = clientVisualCache.get(entryId);
  if (cached && Date.now() - cached.ts < CLIENT_VISUAL_TTL_MS) {
    return cached.url;
  }

  const existing = clientVisualInFlight.get(entryId);
  if (existing) return existing;

  const request = (async () => {
    try {
      const response = await fetch(
        `/api/meals/${encodeURIComponent(entryId)}/visual`,
        { method: "POST" },
      );
      if (!response.ok) {
        clientVisualCache.set(entryId, { ts: Date.now(), url: null });
        return null;
      }
      const payload = (await response.json()) as { visualUrl?: unknown };
      const url =
        typeof payload.visualUrl === "string" && payload.visualUrl
          ? payload.visualUrl
          : null;
      clientVisualCache.set(entryId, { ts: Date.now(), url });
      return url;
    } catch {
      clientVisualCache.set(entryId, { ts: Date.now(), url: null });
      return null;
    } finally {
      clientVisualInFlight.delete(entryId);
    }
  })();

  clientVisualInFlight.set(entryId, request);
  return request;
}

function DosaArt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF6E5" />
          <stop offset="0.55" stopColor="#F9D39E" />
          <stop offset="1" stopColor="#EF9F57" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.2" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#FFF8EA" stopOpacity="0.95" />
          <stop offset="1" stopColor="#FFF8EA" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-dosa`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F8CE7A" />
          <stop offset="0.55" stopColor="#E9A23E" />
          <stop offset="1" stopColor="#CC7B25" />
        </linearGradient>
        <linearGradient id={`${uid}-dosa2`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2BA5C" />
          <stop offset="1" stopColor="#D0852C" />
        </linearGradient>
      </defs>

      <rect width="240" height="180" fill={`url(#${uid}-bg)`} />
      <rect width="240" height="180" fill={`url(#${uid}-sun)`} />
      <circle cx="40" cy="30" r="30" fill="#FFE1AE" opacity="0.55" />
      <circle cx="40" cy="30" r="16" fill="#FFD087" opacity="0.65" />
      <path
        d="M204 22c10 5 17 15 19 26"
        fill="none"
        stroke="#FFF3DA"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Plate */}
      <ellipse cx="130" cy="96" rx="89" ry="58" fill="#8A4B18" opacity="0.16" />
      <ellipse cx="128" cy="85" rx="88" ry="58" fill="#FFF9EE" />
      <ellipse
        cx="128"
        cy="85"
        rx="72"
        ry="45"
        fill="#F5E7D0"
        stroke="#E8D3B4"
        strokeWidth="1.5"
      />

      {/* Rolled dosas */}
      <g transform="rotate(-13 124 78)">
        <rect
          x="65"
          y="56"
          width="116"
          height="43"
          rx="21.5"
          fill="#8C4D18"
          opacity="0.25"
          transform="translate(2 4)"
        />
        <rect
          x="65"
          y="56"
          width="116"
          height="43"
          rx="21.5"
          fill={`url(#${uid}-dosa)`}
        />
        <path
          d="M80 72c21-10 52-11 85-2"
          fill="none"
          stroke="#FBE1A6"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M88 84c22-8 51-8 74-2"
          fill="none"
          stroke="#B96A1F"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M95 60c20-6 42-5 60-1"
          fill="none"
          stroke="#FBEAC2"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.6"
        />
      </g>

      <g transform="rotate(12 151 82)">
        <rect
          x="114"
          y="68"
          width="78"
          height="32"
          rx="16"
          fill="#8C4D18"
          opacity="0.2"
          transform="translate(2 3)"
        />
        <rect
          x="114"
          y="68"
          width="78"
          height="32"
          rx="16"
          fill={`url(#${uid}-dosa2)`}
        />
        <path
          d="M126 82c18-6 39-6 55 0"
          fill="none"
          stroke="#B66820"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.45"
        />
        <path
          d="M129 76c16-4 31-4 45 0"
          fill="none"
          stroke="#F7D796"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Chutney + sambar bowls */}
      <g>
        <circle cx="77" cy="116" r="19" fill="#8A4B18" opacity="0.15" />
        <circle cx="75" cy="113" r="19" fill="#FFF9EE" stroke="#E8D3B4" strokeWidth="1.5" />
        <circle cx="75" cy="113" r="13.5" fill="#F8F3E4" />
        <path
          d="M68 111c3-4 11-4 14 0"
          fill="none"
          stroke="#D9CDB5"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="71" cy="108" r="1.6" fill="#6E9A46" />
        <circle cx="79" cy="113" r="1.6" fill="#6E9A46" />
        <circle cx="72" cy="116" r="1.4" fill="#6E9A46" />
      </g>
      <g>
        <circle cx="174" cy="114" r="18" fill="#8A4B18" opacity="0.15" />
        <circle cx="172" cy="111" r="18" fill="#FFF9EE" stroke="#E8D3B4" strokeWidth="1.5" />
        <circle cx="172" cy="111" r="12.5" fill="#E37A2C" />
        <path
          d="M164 110c5-4 11-3 16 1"
          fill="none"
          stroke="#F4A45C"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="176" cy="107" rx="4" ry="2" fill="#5F8F3D" transform="rotate(-25 176 107)" />
      </g>

      {/* Coriander + steam */}
      <g fill="#5F8F3D">
        <ellipse cx="99" cy="126" rx="4" ry="2" transform="rotate(-30 99 126)" />
        <ellipse cx="154" cy="123" rx="4" ry="2" transform="rotate(25 154 123)" />
        <circle cx="107" cy="120" r="1.5" />
        <circle cx="147" cy="117" r="1.5" />
      </g>
      <g
        fill="none"
        stroke="#FFF9EE"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      >
        <path d="M113 42c-7-8 7-13 0-23" />
        <path d="M133 36c-7-8 7-13 0-22" />
        <path d="M153 42c-6-7 6-11 0-19" />
      </g>
    </>
  );
}

function BowlArt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4F8EC" />
          <stop offset="0.55" stopColor="#CFE3C5" />
          <stop offset="1" stopColor="#8CB89A" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.25" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-oats`} cx="0.38" cy="0.32" r="0.8">
          <stop offset="0" stopColor="#E4C79C" />
          <stop offset="1" stopColor="#BC9060" />
        </radialGradient>
        <linearGradient id={`${uid}-bowl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFCF5" />
          <stop offset="1" stopColor="#EFE1C8" />
        </linearGradient>
      </defs>

      <rect width="240" height="180" fill={`url(#${uid}-bg)`} />
      <rect width="240" height="180" fill={`url(#${uid}-glow)`} />
      <circle cx="203" cy="27" r="30" fill="#E9F2DD" opacity="0.6" />
      <circle cx="203" cy="27" r="16" fill="#BFD9AF" opacity="0.55" />
      <path
        d="M18 138c32 16 68 20 104 10"
        fill="none"
        stroke="#F5FAEF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Spoon */}
      <g transform="rotate(28 187 104)">
        <rect x="181" y="82" width="9" height="50" rx="4.5" fill="#D8C8AE" />
        <ellipse cx="185.5" cy="75" rx="14" ry="19" fill="#F5EBD9" stroke="#D8C8AE" strokeWidth="1.5" />
        <ellipse cx="185.5" cy="75" rx="8.5" ry="12" fill="#E7D8C0" />
      </g>

      {/* Bowl */}
      <ellipse cx="126" cy="102" rx="70" ry="48" fill="#3D5A39" opacity="0.2" />
      <circle cx="124" cy="84" r="65" fill={`url(#${uid}-bowl)`} stroke="#E1D0B4" strokeWidth="2" />
      <circle cx="124" cy="84" r="55" fill="#E8DAC2" />
      <circle cx="124" cy="84" r="51" fill={`url(#${uid}-oats)`} />

      {/* Oat swirl + coffee drizzle */}
      <path
        d="M93 79c8-16 39-22 60-8 14 10 14 25-2 29-17 5-39-1-43-14-3-9 8-15 20-15 13 0 24 6 25 15"
        fill="none"
        stroke="#A47647"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M95 86c16 13 45 14 66 0"
        fill="none"
        stroke="#6D4328"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* Banana slices */}
      <g>
        <circle cx="92" cy="66" r="10.5" fill="#FFF5D6" stroke="#EBD18C" strokeWidth="2" />
        <circle cx="92" cy="66" r="4.5" fill="none" stroke="#E6C575" strokeWidth="1.5" />
        <circle cx="162" cy="70" r="10" fill="#FFF5D6" stroke="#EBD18C" strokeWidth="2" />
        <circle cx="162" cy="70" r="4.3" fill="none" stroke="#E6C575" strokeWidth="1.5" />
        <circle cx="151" cy="104" r="9.5" fill="#FFF5D6" stroke="#EBD18C" strokeWidth="2" />
        <circle cx="151" cy="104" r="4" fill="none" stroke="#E6C575" strokeWidth="1.5" />
      </g>

      {/* Berries */}
      <g fill="#5A4B86">
        <circle cx="111" cy="93" r="5" />
        <circle cx="122" cy="101" r="4.5" />
        <circle cx="135" cy="94" r="4.8" />
        <circle cx="101" cy="85" r="4" />
      </g>
      <g fill="#8F82B8" opacity="0.9">
        <circle cx="109.5" cy="91.5" r="1.4" />
        <circle cx="120.7" cy="99.6" r="1.3" />
        <circle cx="133.6" cy="92.6" r="1.3" />
      </g>

      {/* Mint */}
      <g fill="#5F9D5D">
        <ellipse cx="136" cy="61" rx="10" ry="4.5" transform="rotate(-28 136 61)" />
        <ellipse cx="146" cy="59" rx="9" ry="4" transform="rotate(28 146 59)" />
        <path d="M128 65c7-4 12-4 18 0" fill="none" stroke="#4A7E49" strokeWidth="1.5" strokeLinecap="round" />
      </g>
    </>
  );
}

function SandwichArt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF8DF" />
          <stop offset="0.55" stopColor="#F9DFA0" />
          <stop offset="1" stopColor="#EEB861" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.25" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-bread`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBEBCB" />
          <stop offset="1" stopColor="#EDCF95" />
        </linearGradient>
        <clipPath id={`${uid}-tri1`}>
          <path d="M48 114L104 39L160 114Z" />
        </clipPath>
        <clipPath id={`${uid}-tri2`}>
          <path d="M108 118L157 58L194 118Z" />
        </clipPath>
      </defs>

      <rect width="240" height="180" fill={`url(#${uid}-bg)`} />
      <rect width="240" height="180" fill={`url(#${uid}-glow)`} />
      <circle cx="202" cy="29" r="28" fill="#FFE9B0" opacity="0.65" />
      <circle cx="29" cy="142" r="42" fill="#E9B15D" opacity="0.35" />

      {/* Parchment / board */}
      <g transform="rotate(-7 122 92)">
        <rect x="38" y="46" width="168" height="98" rx="16" fill="#B17B35" opacity="0.18" transform="translate(2 4)" />
        <rect x="38" y="46" width="168" height="98" rx="16" fill="#FFFDF5" opacity="0.9" />
        <path
          d="M54 60h136M54 130h136"
          stroke="#E8D7B5"
          strokeWidth="1.5"
          strokeDasharray="5 7"
          strokeLinecap="round"
          opacity="0.7"
        />
      </g>

      {/* Back sandwich half */}
      <g transform="rotate(6 150 95)">
        <path d="M106 121L157 56L199 121Z" fill="#A76B2C" opacity="0.25" transform="translate(2 4)" />
        <path d="M108 118L157 58L194 118Z" fill={`url(#${uid}-bread)`} />
        <g clipPath={`url(#${uid}-tri2)`}>
          <rect x="104" y="94" width="96" height="10" fill="#F4C64B" />
          <rect x="104" y="104" width="96" height="8" fill="#78A95A" />
          <rect x="104" y="112" width="96" height="9" fill="#D9664E" />
        </g>
        <path
          d="M108 118L157 58L194 118Z"
          fill="none"
          stroke="#C58944"
          strokeWidth="5"
          strokeLinejoin="round"
        />
        <g fill="#F7E7C5" opacity="0.9">
          <ellipse cx="150" cy="79" rx="2" ry="1.2" transform="rotate(20 150 79)" />
          <ellipse cx="159" cy="92" rx="2" ry="1.2" transform="rotate(-15 159 92)" />
          <ellipse cx="143" cy="95" rx="2" ry="1.2" transform="rotate(30 143 95)" />
        </g>
      </g>

      {/* Front sandwich half */}
      <g transform="rotate(-9 105 98)">
        <path d="M46 121L104 35L162 121Z" fill="#A76B2C" opacity="0.25" transform="translate(2 5)" />
        <path d="M48 114L104 39L160 114Z" fill={`url(#${uid}-bread)`} />
        <g clipPath={`url(#${uid}-tri1)`}>
          <rect x="45" y="91" width="120" height="11" fill="#F4C64B" />
          <rect x="45" y="102" width="120" height="8" fill="#7BAE5B" />
          <rect x="45" y="110" width="120" height="10" fill="#DB6B51" />
        </g>
        <path
          d="M48 114L104 39L160 114Z"
          fill="none"
          stroke="#C58944"
          strokeWidth="5.5"
          strokeLinejoin="round"
        />
        <g fill="#F8E9C9" opacity="0.92">
          <ellipse cx="99" cy="64" rx="2.2" ry="1.2" transform="rotate(15 99 64)" />
          <ellipse cx="108" cy="76" rx="2.2" ry="1.2" transform="rotate(-25 108 76)" />
          <ellipse cx="91" cy="82" rx="2.2" ry="1.2" transform="rotate(30 91 82)" />
          <ellipse cx="119" cy="96" rx="2.2" ry="1.2" transform="rotate(10 119 96)" />
        </g>
      </g>

      {/* Garnish */}
      <g>
        <circle cx="50" cy="137" r="8" fill="#D95B45" />
        <circle cx="50" cy="135" r="5" fill="#EF866F" />
        <ellipse cx="68" cy="136" rx="9" ry="5" fill="#6B9C4C" transform="rotate(-25 68 136)" />
        <ellipse cx="187" cy="128" rx="9" ry="4.5" fill="#6B9C4C" transform="rotate(25 187 128)" />
      </g>
    </>
  );
}

function PlateArt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF1E0" />
          <stop offset="0.55" stopColor="#F7C9A8" />
          <stop offset="1" stopColor="#DF9275" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.2" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#FFF9F1" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF9F1" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}-curry`} cx="0.35" cy="0.3" r="0.75">
          <stop offset="0" stopColor="#F5A14B" />
          <stop offset="1" stopColor="#D76A26" />
        </radialGradient>
      </defs>

      <rect width="240" height="180" fill={`url(#${uid}-bg)`} />
      <rect width="240" height="180" fill={`url(#${uid}-glow)`} />
      <circle cx="205" cy="30" r="30" fill="#FFE1C6" opacity="0.65" />
      <path
        d="M18 34c9-8 20-11 31-8"
        fill="none"
        stroke="#FFF7EF"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Thali plate */}
      <ellipse cx="128" cy="98" rx="86" ry="58" fill="#7D3B22" opacity="0.18" />
      <ellipse cx="126" cy="86" rx="86" ry="58" fill="#FFF9EF" />
      <ellipse
        cx="126"
        cy="86"
        rx="71"
        ry="46"
        fill="#F6E8D3"
        stroke="#E8D2B5"
        strokeWidth="1.5"
      />

      {/* Rice */}
      <g>
        <ellipse cx="92" cy="76" rx="31" ry="22" fill="#FFFDF6" />
        <path
          d="M73 70c8-4 18-4 27 0M69 78c9-3 22-3 32 1M82 86c8-2 18-2 26 0"
          fill="none"
          stroke="#E8DDC8"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <g fill="#D9C7A8">
          <ellipse cx="86" cy="66" rx="2.4" ry="1.1" transform="rotate(-25 86 66)" />
          <ellipse cx="102" cy="73" rx="2.4" ry="1.1" transform="rotate(20 102 73)" />
          <ellipse cx="82" cy="80" rx="2.4" ry="1.1" transform="rotate(15 82 80)" />
        </g>
      </g>

      {/* Curry bowl */}
      <g>
        <circle cx="151" cy="72" r="25" fill="#E6CEA9" opacity="0.4" transform="translate(2 3)" />
        <circle cx="149" cy="69" r="25" fill="#FFF8EC" stroke="#E7D2B5" strokeWidth="1.5" />
        <circle cx="149" cy="69" r="19" fill={`url(#${uid}-curry)`} />
        <path
          d="M136 68c6-5 16-6 25-1"
          fill="none"
          stroke="#F9C17D"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity="0.8"
        />
        <ellipse cx="157" cy="63" rx="5" ry="2.4" fill="#5F8F3D" transform="rotate(-25 157 63)" />
        <circle cx="143" cy="74" r="1.5" fill="#FFE1B5" />
        <circle cx="152" cy="78" r="1.5" fill="#FFE1B5" />
      </g>

      {/* Roti */}
      <g transform="rotate(-10 131 112)">
        <ellipse cx="131" cy="114" rx="23" ry="16" fill="#8A5226" opacity="0.22" />
        <ellipse cx="130" cy="111" rx="23" ry="16" fill="#D9A15B" stroke="#B87B3C" strokeWidth="1.5" />
        <g fill="#A96A31" opacity="0.55">
          <ellipse cx="121" cy="107" rx="2.6" ry="1.5" />
          <ellipse cx="134" cy="114" rx="2.2" ry="1.3" />
          <ellipse cx="138" cy="104" rx="2" ry="1.2" />
          <ellipse cx="126" cy="118" rx="1.8" ry="1" />
        </g>
      </g>

      {/* Salad / greens */}
      <g>
        <ellipse cx="91" cy="111" rx="18" ry="12" fill="#F1E4D0" />
        <ellipse cx="84" cy="109" rx="9" ry="5" fill="#6D9C4C" transform="rotate(-20 84 109)" />
        <ellipse cx="96" cy="112" rx="9" ry="5" fill="#86B25E" transform="rotate(25 96 112)" />
        <circle cx="91" cy="106" r="3" fill="#D95B45" />
        <circle cx="102" cy="106" r="2.3" fill="#E8C768" />
      </g>

      <g fill="#5F8F3D" opacity="0.85">
        <circle cx="113" cy="126" r="1.6" />
        <circle cx="166" cy="119" r="1.5" />
        <ellipse cx="168" cy="93" rx="4" ry="2" transform="rotate(25 168 93)" />
      </g>
    </>
  );
}

function SnackArt({ uid }: { uid: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${uid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF7E3" />
          <stop offset="0.55" stopColor="#FCE0A8" />
          <stop offset="1" stopColor="#F0AE61" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0.25" cy="0.15" r="0.75">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-bowl`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFCF6" />
          <stop offset="1" stopColor="#EFDFC7" />
        </linearGradient>
      </defs>

      <rect width="240" height="180" fill={`url(#${uid}-bg)`} />
      <rect width="240" height="180" fill={`url(#${uid}-glow)`} />
      <circle cx="32" cy="30" r="28" fill="#FFE3B0" opacity="0.65" />
      <circle cx="208" cy="132" r="42" fill="#E7B05C" opacity="0.3" />

      {/* Bowl */}
      <ellipse cx="126" cy="100" rx="67" ry="47" fill="#7B4B1F" opacity="0.18" />
      <circle cx="124" cy="83" r="63" fill={`url(#${uid}-bowl)`} stroke="#E3D0B2" strokeWidth="2" />
      <circle cx="124" cy="83" r="53" fill="#F4E7D2" />

      {/* Apple slices */}
      <g>
        <path
          d="M79 78c12-17 31-22 45-11-5 19-22 29-45 11Z"
          fill="#E86A58"
        />
        <path
          d="M86 78c9-11 22-15 33-8-4 12-17 19-33 8Z"
          fill="#F7D9A5"
        />
        <path
          d="M92 77c8-8 18-12 27-7"
          fill="none"
          stroke="#E7B87C"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M162 84c-11-15-29-19-42-9 5 18 21 26 42 9Z"
          fill="#DA5C4C"
        />
        <path
          d="M155 84c-8-10-20-14-30-7 4 12 16 17 30 7Z"
          fill="#F8DCAF"
        />
      </g>

      {/* Orange */}
      <g>
        <circle cx="121" cy="62" r="16" fill="#F3A23A" />
        <circle cx="121" cy="62" r="12.5" fill="#F9C45D" />
        <path
          d="M121 50v24M109 62h24M113 54l16 16M129 54l-16 16"
          stroke="#FCE3A7"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.85"
        />
        <circle cx="121" cy="62" r="2" fill="#FCE3A7" />
      </g>

      {/* Berries */}
      <g fill="#5A4B86">
        <circle cx="140" cy="93" r="5" />
        <circle cx="128" cy="98" r="4.5" />
        <circle cx="150" cy="84" r="4.3" />
        <circle cx="108" cy="96" r="4.4" />
      </g>
      <g fill="#9788C2">
        <circle cx="138.5" cy="91.5" r="1.3" />
        <circle cx="126.7" cy="96.6" r="1.2" />
        <circle cx="148.7" cy="82.7" r="1.2" />
      </g>

      {/* Nuts */}
      <g fill="#C98F4E">
        <ellipse cx="101" cy="66" rx="7" ry="3.5" transform="rotate(-30 101 66)" />
        <ellipse cx="155" cy="104" rx="7" ry="3.5" transform="rotate(25 155 104)" />
        <ellipse cx="117" cy="112" rx="6.5" ry="3.2" transform="rotate(-15 117 112)" />
      </g>
      <g fill="#E5B87D" opacity="0.85">
        <ellipse cx="101" cy="65" rx="4.5" ry="1.7" transform="rotate(-30 101 65)" />
        <ellipse cx="155" cy="103" rx="4.5" ry="1.7" transform="rotate(25 155 103)" />
      </g>

      {/* Mint */}
      <g fill="#5F9D5D">
        <ellipse cx="143" cy="58" rx="9" ry="4" transform="rotate(-25 143 58)" />
        <ellipse cx="151" cy="61" rx="8" ry="3.6" transform="rotate(25 151 61)" />
      </g>
    </>
  );
}

interface MealCardArtProps {
  entryId?: string;
  title: string;
  mealType: MealTypeCapitalized;
  visualUrl?: string | null;
  className?: string;
}

export function MealCardArt({
  entryId,
  title,
  mealType,
  visualUrl,
  className,
}: MealCardArtProps) {
  const uid = React.useId().replace(/:/g, "");
  const variant = pickArtVariant(title, mealType);
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  useEffect(() => {
    if (visualUrl || resolvedUrl || !entryId) return;

    let cancelled = false;
    void requestMealVisual(entryId).then((url) => {
      if (!cancelled && url) setResolvedUrl(url);
    });
    return () => {
      cancelled = true;
    };
  }, [entryId, resolvedUrl, visualUrl]);

  const candidateUrl = visualUrl || resolvedUrl;
  const showPhoto = Boolean(candidateUrl) && failedUrl !== candidateUrl;

  if (candidateUrl && showPhoto) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={candidateUrl}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => setFailedUrl(candidateUrl)}
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full object-cover",
          className,
        )}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 240 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 h-full w-full",
        className,
      )}
    >
      {variant === "dosa" && <DosaArt uid={uid} />}
      {variant === "bowl" && <BowlArt uid={uid} />}
      {variant === "sandwich" && <SandwichArt uid={uid} />}
      {variant === "plate" && <PlateArt uid={uid} />}
      {variant === "snack" && <SnackArt uid={uid} />}
    </svg>
  );
}
