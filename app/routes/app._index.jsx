import { useState, useEffect, useMemo } from "react";
import {
  useLoaderData,
  useActionData,
  useSubmit,
  useNavigation,
} from "react-router";
import {
  Page,
  Layout,
  Card,
  Tabs,
  BlockStack,
  InlineStack,
  InlineGrid,
  Text,
  TextField,
  Select,
  Checkbox,
  Banner,
  Divider,
  Box,
  Badge,
  Button,
  ButtonGroup,
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

const ALLOWED_LAYOUTS = [
  "icon_row",
  "grid_cards",
  "pill_chips",
  "payment_stack",
];

const LAYOUT_OPTIONS = [
  {
    id: "icon_row",
    name: "Minimal Icon Strip",
    tag: "Product Page",
    desc: "Clean icons + short copy, ideal directly below the Add to Cart button.",
  },
  {
    id: "grid_cards",
    name: "Bento Card Grid",
    tag: "Full Section",
    desc: "Structured cards with icons, titles, and subtitles for landing & product pages.",
  },
  {
    id: "pill_chips",
    name: "Compact Trust Pills",
    tag: "Cart / Narrow",
    desc: "Rounded chips that wrap naturally inside drawers, sidebars, or tight slots.",
  },
  {
    id: "payment_stack",
    name: "Checkout & Payment Box",
    tag: "Conversion",
    desc: "Framed payment block pairing active store payment icons with key assurances.",
  },
];

const COLOR_PRESETS = [
  {
    id: "clean_light",
    label: "Clean Light",
    colors: {
      bgColor: "#ffffff",
      cardBg: "#f8fafc",
      textColor: "#0f172a",
      mutedColor: "#475569",
      iconColor: "#0f172a",
      borderColor: "#e2e8f0",
    },
  },
  {
    id: "soft_slate",
    label: "Soft Slate",
    colors: {
      bgColor: "#f1f5f9",
      cardBg: "#ffffff",
      textColor: "#0f172a",
      mutedColor: "#475569",
      iconColor: "#2563eb",
      borderColor: "#cbd5e1",
    },
  },
  {
    id: "obsidian",
    label: "Obsidian Dark",
    colors: {
      bgColor: "#0f172a",
      cardBg: "#1e293b",
      textColor: "#f8fafc",
      mutedColor: "#cbd5e1",
      iconColor: "#ffffff",
      borderColor: "#334155",
    },
  },
  {
    id: "warm_sand",
    label: "Warm Sand",
    colors: {
      bgColor: "#f5f0e8",
      cardBg: "#fdfaf5",
      textColor: "#292524",
      mutedColor: "#57534e",
      iconColor: "#78350f",
      borderColor: "#e2d8ca",
    },
  },
  {
    id: "emerald_tint",
    label: "Fresh Mint",
    colors: {
      bgColor: "#ecfdf5",
      cardBg: "#ffffff",
      textColor: "#064e3b",
      mutedColor: "#047857",
      iconColor: "#059669",
      borderColor: "#a7f3d0",
    },
  },
  {
    id: "indigo_night",
    label: "Midnight Indigo",
    colors: {
      bgColor: "#172554",
      cardBg: "#1e3a8a",
      textColor: "#f8fafc",
      mutedColor: "#bfdbfe",
      iconColor: "#facc15",
      borderColor: "#3b82f6",
    },
  },
];

const ICON_OPTIONS = [
  { label: "Shield (Security)", value: "shield" },
  { label: "Lock (Checkout)", value: "lock" },
  { label: "Verified Seal", value: "verified" },
  { label: "Credit Card (Payments)", value: "credit_card" },
  { label: "Truck (Shipping)", value: "truck" },
  { label: "Globe (Worldwide)", value: "globe" },
  { label: "Package (Tracked)", value: "package" },
  { label: "Clock (Fast Dispatch)", value: "clock" },
  { label: "Refresh (Returns)", value: "refresh" },
  { label: "Award (Quality)", value: "award" },
  { label: "Check Circle", value: "check_circle" },
  { label: "Chat (Email Help)", value: "chat" },
  { label: "Headset (Support)", value: "headset" },
  { label: "Heart (Care)", value: "heart" },
  { label: "Leaf (Eco)", value: "leaf" },
  { label: "Sparkle (Craft)", value: "sparkle" },
];

const BADGE_PACKS = [
  {
    id: "general",
    label: "General Store",
    badges: [
      { enabled: true, icon: "shield", title: "Secure Checkout", subtitle: "Encrypted payment flow", url: "" },
      { enabled: true, icon: "truck", title: "Tracked Shipping", subtitle: "Updates on every order", url: "/policies/shipping-policy" },
      { enabled: true, icon: "refresh", title: "Easy Returns", subtitle: "Clear return window", url: "/policies/refund-policy" },
      { enabled: true, icon: "chat", title: "Friendly Support", subtitle: "Direct email assistance", url: "" },
    ],
  },
  {
    id: "shipping",
    label: "Fast Logistics",
    badges: [
      { enabled: true, icon: "clock", title: "Quick Dispatch", subtitle: "Ships on business days", url: "/policies/shipping-policy" },
      { enabled: true, icon: "package", title: "Careful Packaging", subtitle: "Protected in transit", url: "" },
      { enabled: true, icon: "globe", title: "Wide Delivery", subtitle: "Regional & global carriers", url: "" },
      { enabled: true, icon: "verified", title: "Tracking Included", subtitle: "Sent after fulfillment", url: "" },
    ],
  },
  {
    id: "apparel",
    label: "Apparel & Gifts",
    badges: [
      { enabled: true, icon: "refresh", title: "Simple Exchanges", subtitle: "Swap sizes with ease", url: "/policies/refund-policy" },
      { enabled: true, icon: "award", title: "Quality Checked", subtitle: "Inspected before shipping", url: "" },
      { enabled: true, icon: "heart", title: "Gift Friendly", subtitle: "Ready for gifting", url: "" },
      { enabled: true, icon: "headset", title: "Sizing Help", subtitle: "Ask our team anytime", url: "" },
    ],
  },
  {
    id: "eco",
    label: "Eco & Handmade",
    badges: [
      { enabled: true, icon: "leaf", title: "Thoughtful Materials", subtitle: "Lower-waste packaging", url: "" },
      { enabled: true, icon: "sparkle", title: "Small-Batch Craft", subtitle: "Made with attention", url: "" },
      { enabled: true, icon: "check_circle", title: "Direct From Maker", subtitle: "No middleman markups", url: "" },
      { enabled: true, icon: "lock", title: "Safe Payments", subtitle: "Trusted store checkout", url: "" },
    ],
  },
];

const INITIAL_CONFIG = {
  layout: "icon_row",
  containerMode: "transparent", // transparent | card_box | full_band
  cardStyle: "bordered", // bordered | elevated | flat
  iconStyle: "soft_circle", // plain | soft_circle | outlined | solid_box
  alignment: "center", // left | center
  columnsDesktop: 4, // 2 | 3 | 4
  iconSize: 20, // 18 | 22 | 26
  radius: 12, // 4 | 12 | 20
  paddingY: 20, // 12 | 20 | 32
  gap: 14, // 10 | 14 | 20
  bgColor: "#ffffff",
  cardBg: "#f8fafc",
  textColor: "#0f172a",
  mutedColor: "#475569",
  iconColor: "#0f172a",
  borderColor: "#e2e8f0",
  isLight: true,
  sectionHeading: "",
  showPayments: true,
  monoPayments: false,
  paymentHeading: "Accepted Payment Methods",
  badges: BADGE_PACKS[0].badges,
};

function expandHex(hex) {
  if (typeof hex !== "string") return "#000000";
  const v = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(v)) return v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    return "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
  }
  return "#000000";
}

function isHexLight(hex) {
  const full = expandHex(hex);
  const r = parseInt(full.slice(1, 3), 16) / 255;
  const g = parseInt(full.slice(3, 5), 16) / 255;
  const b = parseInt(full.slice(5, 7), 16) / 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 0.55;
}

function sanitizeColor(value, fallback) {
  if (typeof value === "string" && /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value.trim())) {
    return expandHex(value.trim());
  }
  return fallback;
}

function sanitizeUrl(value) {
  if (typeof value !== "string") return "";
  const v = value.trim();
  if (!v) return "";
  if (
    v.startsWith("/") ||
    v.startsWith("#") ||
    v.startsWith("https://") ||
    v.startsWith("http://") ||
    v.startsWith("mailto:") ||
    v.startsWith("tel:")
  ) {
    return v;
  }
  return "";
}

function sanitizeConfig(raw) {
  const layout = ALLOWED_LAYOUTS.includes(raw?.layout) ? raw.layout : INITIAL_CONFIG.layout;
  const containerMode = ["transparent", "card_box", "full_band"].includes(raw?.containerMode)
    ? raw.containerMode
    : INITIAL_CONFIG.containerMode;
  const cardStyle = ["bordered", "elevated", "flat"].includes(raw?.cardStyle)
    ? raw.cardStyle
    : INITIAL_CONFIG.cardStyle;
  const iconStyle = ["plain", "soft_circle", "outlined", "solid_box"].includes(raw?.iconStyle)
    ? raw.iconStyle
    : INITIAL_CONFIG.iconStyle;
  const alignment = raw?.alignment === "left" ? "left" : "center";
  const columnsDesktop = [2, 3, 4].includes(Number(raw?.columnsDesktop))
    ? Number(raw.columnsDesktop)
    : 4;
  const iconSize = Math.min(28, Math.max(16, parseInt(raw?.iconSize, 10) || 20));
  const radius = Math.min(24, Math.max(0, parseInt(raw?.radius, 10) || 12));
  const paddingY = Math.min(64, Math.max(8, parseInt(raw?.paddingY, 10) || 20));
  const gap = Math.min(28, Math.max(6, parseInt(raw?.gap, 10) || 14));
  const bgColor = sanitizeColor(raw?.bgColor, INITIAL_CONFIG.bgColor);

  const validIconSet = new Set(ICON_OPTIONS.map((i) => i.value));
  const badges = Array.isArray(raw?.badges)
    ? raw.badges.slice(0, 6).map((b) => ({
        enabled: b?.enabled !== false,
        icon: validIconSet.has(b?.icon) ? b.icon : "shield",
        title: String(b?.title ?? "").slice(0, 50),
        subtitle: String(b?.subtitle ?? "").slice(0, 90),
        url: sanitizeUrl(b?.url),
      }))
    : INITIAL_CONFIG.badges;

  return {
    layout,
    containerMode,
    cardStyle,
    iconStyle,
    alignment,
    columnsDesktop,
    iconSize,
    radius,
    paddingY,
    gap,
    bgColor,
    cardBg: sanitizeColor(raw?.cardBg, INITIAL_CONFIG.cardBg),
    textColor: sanitizeColor(raw?.textColor, INITIAL_CONFIG.textColor),
    mutedColor: sanitizeColor(raw?.mutedColor, INITIAL_CONFIG.mutedColor),
    iconColor: sanitizeColor(raw?.iconColor, INITIAL_CONFIG.iconColor),
    borderColor: sanitizeColor(raw?.borderColor, INITIAL_CONFIG.borderColor),
    isLight: isHexLight(bgColor),
    sectionHeading: String(raw?.sectionHeading ?? "").slice(0, 80),
    showPayments: raw?.showPayments !== false,
    monoPayments: raw?.monoPayments === true,
    paymentHeading: String(raw?.paymentHeading ?? "").slice(0, 60),
    badges: badges.length > 0 ? badges : INITIAL_CONFIG.badges,
  };
}

// ================= 后端 Loader =================
export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`#graphql
    query LoadTrustCraftConfig {
      currentAppInstallation {
        id
        metafield(namespace: "trust_craft", key: "config") {
          value
        }
      }
      shop {
        name
      }
    }
  `);

  const payload = await response.json();
  const installation = payload?.data?.currentAppInstallation;
  let stored = {};
  if (installation?.metafield?.value) {
    try {
      stored = JSON.parse(installation.metafield.value);
    } catch {
      stored = {};
    }
  }

  const merged = {
    ...INITIAL_CONFIG,
    ...stored,
    badges: Array.isArray(stored.badges) && stored.badges.length > 0
      ? stored.badges
      : INITIAL_CONFIG.badges,
  };
  merged.isLight = isHexLight(merged.bgColor);

  return {
    ownerId: installation?.id || "",
    shopName: payload?.data?.shop?.name || "Your Store",
    config: merged,
  };
};

// ================= 后端 Action =================
export const action = async ({ request }) => {
  const { admin } = await authenticate.admin(request);
  const formData = await request.formData();
  const ownerId = String(formData.get("ownerId") || "");
  const rawJson = String(formData.get("config") || "{}");

  if (!ownerId) {
    return { saved: false, message: "Missing app installation identifier." };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { saved: false, message: "Invalid JSON configuration." };
  }

  const cleanConfig = sanitizeConfig(parsed);

  try {
    const res = await admin.graphql(
      `#graphql
      mutation SaveTrustCraftConfig($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          metafields {
            id
          }
          userErrors {
            field
            message
          }
        }
      }`,
      {
        variables: {
          metafields: [
            {
              ownerId,
              namespace: "trust_craft",
              key: "config",
              type: "json",
              value: JSON.stringify(cleanConfig),
            },
          ],
        },
      }
    );

    const out = await res.json();
    const errs = out?.data?.metafieldsSet?.userErrors || [];
    if (errs.length > 0) {
      return { saved: false, message: errs[0].message };
    }
    return {
      saved: true,
      message: "Published! Refresh your storefront to see the updated trust badges.",
      savedConfig: cleanConfig,
    };
  } catch (e) {
    console.error("TrustCraft save failed:", e);
    return { saved: false, message: "Could not save settings right now. Please try again." };
  }
};

// ================= 16 个原创线性 SVG 图标 =================
function TrustIcon({ name, size = 20 }) {
  const paths = {
    shield: (
      <>
        <path d="M12 2l8 4v6c0 5-3.4 9.4-8 10-4.6-.6-8-5-8-10V6l8-4z" />
        <path d="M9 12l2 2 4-4" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    ),
    verified: (
      <>
        <path d="M12 2.5l2.5 1.8 3.1-.1 1 3 2.5 1.9-.9 3 .9 3-2.5 1.9-1 3-3.1-.1L12 21.5l-2.5-1.8-3.1.1-1-3-2.5-1.9.9-3-.9-3 2.5-1.9 1-3 3.1.1L12 2.5z" />
        <path d="M8.8 12.2l2.2 2.2 4.4-4.5" />
      </>
    ),
    credit_card: (
      <>
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
        <path d="M6 15h4" />
      </>
    ),
    truck: (
      <>
        <rect x="1" y="5" width="14" height="11" rx="1" />
        <path d="M15 9h4l3 3v4h-7V9z" />
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="18" r="2" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a13 13 0 0 1 0 18" />
        <path d="M12 3a13 13 0 0 0 0 18" />
      </>
    ),
    package: (
      <>
        <path d="M21 8l-9-5-9 5v8l9 5 9-5V8z" />
        <path d="M3.3 8L12 13l8.7-5" />
        <path d="M12 22V13" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    refresh: (
      <>
        <path d="M3 12a9 9 0 0 1 15.3-6.4L21 8" />
        <path d="M21 3v5h-5" />
        <path d="M21 12a9 9 0 0 1-15.3 6.4L3 16" />
        <path d="M3 21v-5h5" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="8.5" r="5.5" />
        <path d="M8.8 13.3L7.5 21l4.5-2.6L16.5 21l-1.3-7.7" />
      </>
    ),
    check_circle: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M8.5 12.2l2.3 2.3 4.7-4.8" />
      </>
    ),
    chat: (
      <path d="M21 11.5a8 8 0 0 1-8.5 8 8.3 8.3 0 0 1-3.5-.8L4 20l1.3-4.6A8 8 0 1 1 21 11.5z" />
    ),
    headset: (
      <>
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="3" y="13" width="4" height="6" rx="2" />
        <rect x="17" y="13" width="4" height="6" rx="2" />
        <path d="M19 19a3 3 0 0 1-3 3h-3" />
      </>
    ),
    heart: (
      <path d="M20.4 5.6a5 5 0 0 0-7.1 0L12 6.9l-1.3-1.3a5 5 0 1 0-7.1 7.1L12 21l8.4-8.3a5 5 0 0 0 0-7.1z" />
    ),
    leaf: (
      <>
        <path d="M19 4C11 4 5 9 5 17v3h3c8 0 13-6 13-14V4h-2z" />
        <path d="M5 20l9-9" />
      </>
    ),
    sparkle: (
      <>
        <path d="M12 3l1.9 5.3L19 10l-5.1 1.7L12 17l-1.9-5.3L5 10l5.1-1.7L12 3z" />
        <path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name] || paths.shield}
    </svg>
  );
}

function ColorSwatchField({ label, value, onChange }) {
  const safeHex = expandHex(value);
  return (
    <TextField
      label={label}
      value={value}
      onChange={onChange}
      autoComplete="off"
      prefix={
        <input
          type="color"
          aria-label={`Pick ${label}`}
          value={safeHex}
          onChange={(e) => onChange(e.target.value)}
          style={{
            width: "18px",
            height: "18px",
            padding: 0,
            border: "1px solid rgba(0,0,0,0.2)",
            borderRadius: "4px",
            cursor: "pointer",
            background: "transparent",
          }}
        />
      }
    />
  );
}

function LayoutThumb({ id, active }) {
  const stroke = active ? "#0f172a" : "#64748b";
  const accent = active ? "#0f172a" : "#475569";
  const soft = active ? "#cbd5e1" : "#e2e8f0";

  return (
    <svg
      width="100%"
      height="42"
      viewBox="0 0 140 42"
      fill="none"
      style={{ display: "block", borderRadius: "6px", background: active ? "#e2e8f0" : "#f1f5f9" }}
    >
      {id === "icon_row" && (
        <>
          {[18, 52, 86, 120].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="14" r="6" fill="#fff" stroke={stroke} strokeWidth="1.2" />
              <rect x={cx - 12} y="24" width="24" height="3" rx="1.5" fill={accent} />
              <rect x={cx - 9} y="30" width="18" height="2" rx="1" fill={soft} />
            </g>
          ))}
        </>
      )}
      {id === "grid_cards" && (
        <>
          {[
            [6, 5],
            [72, 5],
            [6, 23],
            [72, 23],
          ].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect x={x} y={y} width="62" height="14" rx="3" fill="#fff" stroke={stroke} strokeWidth="1" />
              <circle cx={x + 9} cy={y + 7} r="3.5" fill={soft} />
              <rect x={x + 17} y={y + 4} width="28" height="2.6" rx="1" fill={accent} />
              <rect x={x + 17} y={y + 8.5} width="20" height="2" rx="1" fill={soft} />
            </g>
          ))}
        </>
      )}
      {id === "pill_chips" && (
        <>
          <rect x="8" y="8" width="38" height="11" rx="5.5" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="50" y="8" width="44" height="11" rx="5.5" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="98" y="8" width="34" height="11" rx="5.5" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="24" y="23" width="46" height="11" rx="5.5" fill="#fff" stroke={stroke} strokeWidth="1" />
          <rect x="74" y="23" width="42" height="11" rx="5.5" fill="#fff" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {id === "payment_stack" && (
        <>
          <rect x="8" y="5" width="124" height="32" rx="4" fill="#fff" stroke={stroke} strokeWidth="1.2" />
          <rect x="44" y="10" width="52" height="3" rx="1.5" fill={accent} />
          {[32, 52, 72, 92].map((x) => (
            <rect key={x} x={x} y="16" width="16" height="8" rx="1.5" fill={soft} />
          ))}
          <rect x="22" y="28" width="28" height="2.5" rx="1" fill={stroke} />
          <rect x="56" y="28" width="28" height="2.5" rx="1" fill={stroke} />
          <rect x="90" y="28" width="28" height="2.5" rx="1" fill={stroke} />
        </>
      )}
    </svg>
  );
}

function LivePreview({ cfg, mode }) {
  const isMobile = mode === "mobile";
  const light = isHexLight(cfg.bgColor);
  const activeBadges = (cfg.badges || []).filter((b) => b.enabled !== false);
  const isCenter = cfg.alignment === "center";
  const previewCols = isMobile ? (cfg.layout === "grid_cards" ? 1 : 2) : Math.min(cfg.columnsDesktop, activeBadges.length || 1);

  const iconBoxStyle = () => {
    const dim = `${cfg.iconSize + 14}px`;
    const base = {
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      color: cfg.iconColor,
    };
    if (cfg.iconStyle === "soft_circle") {
      return {
        ...base,
        width: dim,
        height: dim,
        borderRadius: "999px",
        background: light ? "rgba(15,23,42,0.06)" : "rgba(255,255,255,0.12)",
      };
    }
    if (cfg.iconStyle === "outlined") {
      return {
        ...base,
        width: dim,
        height: dim,
        borderRadius: "10px",
        border: `1px solid ${cfg.borderColor}`,
      };
    }
    if (cfg.iconStyle === "solid_box") {
      return {
        ...base,
        width: dim,
        height: dim,
        borderRadius: "10px",
        background: cfg.iconColor,
        color: isHexLight(cfg.iconColor) ? "#0f172a" : "#ffffff",
      };
    }
    return base;
  };

  const cardSurface = {
    background: cfg.cardStyle === "flat" ? "transparent" : cfg.cardBg,
    border: cfg.cardStyle === "flat" ? "none" : `1px solid ${cfg.borderColor}`,
    borderRadius: `${cfg.radius}px`,
    boxShadow:
      cfg.cardStyle === "elevated"
        ? light
          ? "0 6px 16px rgba(15,23,42,0.07)"
          : "0 8px 20px rgba(0,0,0,0.3)"
        : "none",
  };

  const paymentsPreview = cfg.showPayments ? (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: isCenter || cfg.layout === "payment_stack" ? "center" : "flex-start" }}>
      {cfg.paymentHeading && (
        <span style={{ fontSize: "10px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: cfg.mutedColor }}>
          {cfg.paymentHeading}
        </span>
      )}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "5px",
          justifyContent: isCenter || cfg.layout === "payment_stack" ? "center" : "flex-start",
          filter: cfg.monoPayments ? "grayscale(1)" : "none",
          opacity: cfg.monoPayments ? 0.78 : 1,
        }}
      >
        {["VISA", "MC", "AMEX", "PayPal"].map((p) => (
          <span
            key={p}
            style={{
              fontSize: "9px",
              padding: "2px 6px",
              borderRadius: "3px",
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid rgba(0,0,0,0.12)",
              fontWeight: 700,
            }}
          >
            {p}
          </span>
        ))}
      </div>
    </div>
  ) : null;

  return (
    <div
      style={{
        width: isMobile ? "310px" : "100%",
        maxWidth: "100%",
        margin: "0 auto",
        padding: cfg.containerMode === "transparent" ? "14px" : "0",
        background: cfg.containerMode === "transparent" ? "#ffffff" : "transparent",
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          background: cfg.containerMode === "transparent" ? "transparent" : cfg.bgColor,
          color: cfg.textColor,
          padding: cfg.containerMode === "transparent" ? "6px 0" : `${Math.min(28, Math.max(12, cfg.paddingY))}px 14px`,
          borderRadius: cfg.containerMode === "card_box" ? `${cfg.radius}px` : "0",
          border: cfg.containerMode === "card_box" ? `1px solid ${cfg.borderColor}` : "none",
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: "12px",
          lineHeight: 1.4,
        }}
      >
        {cfg.sectionHeading && (
          <div style={{ fontWeight: 700, fontSize: "13px", textAlign: isCenter ? "center" : "left", marginBottom: "10px" }}>
            {cfg.sectionHeading}
          </div>
        )}

        {cfg.layout === "pill_chips" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", justifyContent: isCenter ? "center" : "flex-start" }}>
            {activeBadges.map((b, i) => (
              <div
                key={i}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "5px 10px",
                  borderRadius: "999px",
                  background: cfg.cardBg,
                  border: `1px solid ${cfg.borderColor}`,
                  fontSize: "11px",
                  fontWeight: 600,
                }}
              >
                <span style={{ display: "inline-flex", color: cfg.iconColor }}>
                  <TrustIcon name={b.icon} size={Math.max(13, Math.min(18, cfg.iconSize - 4))} />
                </span>
                <span>{b.title}</span>
              </div>
            ))}
          </div>
        )}

        {cfg.layout === "icon_row" && (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${previewCols}, minmax(0, 1fr))`, gap: `${Math.min(16, cfg.gap)}px` }}>
            {activeBadges.map((b, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: isCenter ? "center" : "flex-start",
                  textAlign: isCenter ? "center" : "left",
                  gap: "5px",
                }}
              >
                <span style={iconBoxStyle()}>
                  <TrustIcon name={b.icon} size={Math.min(22, cfg.iconSize)} />
                </span>
                <div style={{ fontWeight: 700, fontSize: "11px" }}>{b.title}</div>
                {b.subtitle && (
                  <div style={{ fontSize: "10px", color: cfg.mutedColor }}>{b.subtitle}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {cfg.layout === "grid_cards" && (
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${previewCols}, minmax(0, 1fr))`, gap: `${Math.min(14, cfg.gap)}px` }}>
            {activeBadges.map((b, i) => (
              <div
                key={i}
                style={{
                  ...cardSurface,
                  padding: "10px",
                  display: "flex",
                  flexDirection: isCenter ? "column" : "row",
                  alignItems: isCenter ? "center" : "flex-start",
                  textAlign: isCenter ? "center" : "left",
                  gap: "8px",
                }}
              >
                <span style={iconBoxStyle()}>
                  <TrustIcon name={b.icon} size={Math.min(20, cfg.iconSize)} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "11px" }}>{b.title}</div>
                  {b.subtitle && (
                    <div style={{ fontSize: "10px", color: cfg.mutedColor, marginTop: "2px" }}>
                      {b.subtitle}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {cfg.layout === "payment_stack" && (
          <div style={{ ...cardSurface, padding: "12px", display: "flex", flexDirection: "column", gap: "10px" }}>
            {paymentsPreview}
            <div style={{ borderTop: `1px solid ${cfg.borderColor}`, paddingTop: "10px", display: "flex", flexWrap: "wrap", gap: "8px 14px", justifyContent: "center" }}>
              {activeBadges.map((b, i) => (
                <div key={i} style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "10px", fontWeight: 600 }}>
                  <span style={{ display: "inline-flex", color: cfg.iconColor }}>
                    <TrustIcon name={b.icon} size={14} />
                  </span>
                  <span>{b.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {cfg.layout !== "payment_stack" && paymentsPreview && (
          <div style={{ borderTop: `1px solid ${cfg.borderColor}`, marginTop: "12px", paddingTop: "10px" }}>
            {paymentsPreview}
          </div>
        )}
      </div>
    </div>
  );
}

// ================= 后台主界面 =================
export default function TrustCraftDashboard() {
  const { ownerId, config: initialCfg } = useLoaderData();
  const actionResult = useActionData();
  const submit = useSubmit();
  const nav = useNavigation();

  const saving = nav.state === "submitting";
  const [baseline, setBaseline] = useState(initialCfg);
  const [cfg, setCfg] = useState(initialCfg);
  const [activeTab, setActiveTab] = useState(0);
  const [previewMode, setPreviewMode] = useState("desktop");
  const [noticeOpen, setNoticeOpen] = useState(false);

  useEffect(() => {
    if (actionResult) {
      setNoticeOpen(true);
      if (actionResult.savedConfig) {
        setCfg(actionResult.savedConfig);
        setBaseline(actionResult.savedConfig);
      }
    }
  }, [actionResult]);

  const isDirty = useMemo(
    () => JSON.stringify(cfg) !== JSON.stringify(baseline),
    [cfg, baseline]
  );

  const setField = (key, val) => setCfg((prev) => ({ ...prev, [key]: val }));

  const applyPalette = (colors) => {
    setCfg((prev) => ({ ...prev, ...colors, isLight: isHexLight(colors.bgColor) }));
  };

  const applyPack = (packBadges) => {
    setCfg((prev) => ({
      ...prev,
      badges: packBadges.map((b) => ({ ...b })),
    }));
  };

  const updateBadge = (index, field, val) => {
    setCfg((prev) => ({
      ...prev,
      badges: prev.badges.map((b, i) => (i === index ? { ...b, [field]: val } : b)),
    }));
  };

  const moveBadge = (index, delta) => {
    setCfg((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.badges.length) return prev;
      const next = [...prev.badges];
      [next[index], next[target]] = [next[target], next[index]];
      return { ...prev, badges: next };
    });
  };

  const addBadge = () => {
    setCfg((prev) =>
      prev.badges.length < 6
        ? {
            ...prev,
            badges: [
              ...prev.badges,
              { enabled: true, icon: "verified", title: "New Assurance", subtitle: "Short supporting note", url: "" },
            ],
          }
        : prev
    );
  };

  const removeBadge = (index) => {
    setCfg((prev) =>
      prev.badges.length > 1
        ? { ...prev, badges: prev.badges.filter((_, i) => i !== index) }
        : prev
    );
  };

  const handleSave = () => {
    setNoticeOpen(false);
    submit({ ownerId, config: JSON.stringify(cfg) }, { method: "post" });
  };

  const tabs = [
    { id: "badges", content: "Badges & Content", panelID: "panel-badges" },
    { id: "design", content: "Layout & Style", panelID: "panel-design" },
  ];

  return (
    <Page
      title="TrustCraft Badges"
      titleMetadata={
        isDirty ? (
          <Badge tone="attention">Unsaved changes</Badge>
        ) : (
          <Badge tone="success">Published</Badge>
        )
      }
      subtitle="Essential trust badges, crisp vector icons & live store payment methods."
      primaryAction={{
        content: saving ? "Publishing..." : "Save & Publish",
        onAction: handleSave,
        loading: saving,
      }}
      secondaryActions={[
        ...(isDirty ? [{ content: "Discard", onAction: () => setCfg(baseline) }] : []),
        { content: "Reset Defaults", onAction: () => setCfg({ ...INITIAL_CONFIG }) },
      ]}
    >
      <BlockStack gap="400">
        {noticeOpen && actionResult && (
          <Banner
            tone={actionResult.saved ? "success" : "critical"}
            title={actionResult.message}
            onDismiss={() => setNoticeOpen(false)}
          />
        )}

        <Layout>
          <Layout.Section>
            <Card padding="0">
              <Tabs tabs={tabs} selected={activeTab} onSelect={setActiveTab} fitted>
                <Box padding="400">
                  {activeTab === 0 && (
                    <BlockStack gap="400">
                      <BlockStack gap="200">
                        <Text as="h2" variant="headingMd">
                          Quick Starter Packs
                        </Text>
                        <InlineStack gap="200" wrap>
                          {BADGE_PACKS.map((pack) => (
                            <Button
                              key={pack.id}
                              size="slim"
                              onClick={() => applyPack(pack.badges)}
                            >
                              {pack.label}
                            </Button>
                          ))}
                        </InlineStack>
                      </BlockStack>

                      <Divider />

                      <InlineStack align="space-between" blockAlign="center" wrap>
                        <Text as="h2" variant="headingMd">
                          Your Trust Badges ({cfg.badges.length}/6)
                        </Text>
                        <Button
                          size="slim"
                          onClick={addBadge}
                          disabled={cfg.badges.length >= 6}
                        >
                          Add badge
                        </Button>
                      </InlineStack>

                      {cfg.badges.map((b, idx) => (
                        <Box
                          key={idx}
                          padding="300"
                          background="bg-surface-secondary"
                          borderRadius="200"
                        >
                          <BlockStack gap="250">
                            <InlineStack align="space-between" blockAlign="center" wrap>
                              <Checkbox
                                label={`Badge #${idx + 1} visible`}
                                checked={b.enabled}
                                onChange={(v) => updateBadge(idx, "enabled", v)}
                              />
                              <InlineStack gap="150">
                                <ButtonGroup>
                                  <Button
                                    size="slim"
                                    disabled={idx === 0}
                                    onClick={() => moveBadge(idx, -1)}
                                  >
                                    ↑
                                  </Button>
                                  <Button
                                    size="slim"
                                    disabled={idx === cfg.badges.length - 1}
                                    onClick={() => moveBadge(idx, 1)}
                                  >
                                    ↓
                                  </Button>
                                </ButtonGroup>
                                <Button
                                  variant="plain"
                                  tone="critical"
                                  disabled={cfg.badges.length <= 1}
                                  onClick={() => removeBadge(idx)}
                                >
                                  Remove
                                </Button>
                              </InlineStack>
                            </InlineStack>

                            <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                              <Select
                                label="Icon"
                                options={ICON_OPTIONS}
                                value={b.icon}
                                onChange={(v) => updateBadge(idx, "icon", v)}
                              />
                              <TextField
                                label="Title"
                                value={b.title}
                                onChange={(v) => updateBadge(idx, "title", v)}
                                autoComplete="off"
                              />
                              <TextField
                                label="Subtitle (optional)"
                                value={b.subtitle}
                                onChange={(v) => updateBadge(idx, "subtitle", v)}
                                autoComplete="off"
                              />
                              <TextField
                                label="Link URL (optional)"
                                placeholder="/policies/refund-policy"
                                value={b.url}
                                onChange={(v) => updateBadge(idx, "url", v)}
                                autoComplete="off"
                              />
                            </InlineGrid>
                          </BlockStack>
                        </Box>
                      ))}

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Headings &amp; Payment Icons
                        </Text>
                        <TextField
                          label="Section heading (optional)"
                          placeholder="e.g., Why shop with us"
                          value={cfg.sectionHeading}
                          onChange={(v) => setField("sectionHeading", v)}
                          autoComplete="off"
                        />
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="200">
                          <Checkbox
                            label="Show store's enabled payment icons"
                            checked={cfg.showPayments}
                            onChange={(v) => setField("showPayments", v)}
                          />
                          <Checkbox
                            label="Muted monochrome payment icons"
                            checked={cfg.monoPayments}
                            disabled={!cfg.showPayments}
                            onChange={(v) => setField("monoPayments", v)}
                          />
                        </InlineGrid>
                        {cfg.showPayments && (
                          <TextField
                            label="Payment icons heading"
                            value={cfg.paymentHeading}
                            onChange={(v) => setField("paymentHeading", v)}
                            autoComplete="off"
                          />
                        )}
                      </BlockStack>
                    </BlockStack>
                  )}

                  {activeTab === 1 && (
                    <BlockStack gap="500">
                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Layout Style
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          {LAYOUT_OPTIONS.map((opt) => {
                            const active = cfg.layout === opt.id;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => setField("layout", opt.id)}
                                style={{
                                  textAlign: "left",
                                  padding: "12px",
                                  borderRadius: "10px",
                                  cursor: "pointer",
                                  border: active ? "2px solid #0f172a" : "1px solid #cbd5e1",
                                  backgroundColor: active ? "#f8fafc" : "#ffffff",
                                }}
                              >
                                <BlockStack gap="200">
                                  <LayoutThumb id={opt.id} active={active} />
                                  <InlineStack align="space-between" blockAlign="center">
                                    <Text as="span" variant="headingSm">
                                      {opt.name}
                                    </Text>
                                    <Badge tone={active ? "success" : "info"}>
                                      {opt.tag}
                                    </Badge>
                                  </InlineStack>
                                  <Text as="p" variant="bodySm" tone="subdued">
                                    {opt.desc}
                                  </Text>
                                </BlockStack>
                              </button>
                            );
                          })}
                        </InlineGrid>
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <InlineStack align="space-between" blockAlign="center" wrap>
                          <Text as="h2" variant="headingMd">
                            Color Palette
                          </Text>
                          <InlineStack gap="150" wrap>
                            {COLOR_PRESETS.map((p) => (
                              <Button
                                key={p.id}
                                size="slim"
                                onClick={() => applyPalette(p.colors)}
                              >
                                {p.label}
                              </Button>
                            ))}
                          </InlineStack>
                        </InlineStack>
                        <InlineGrid columns={{ xs: 1, sm: 3 }} gap="300">
                          <ColorSwatchField label="Block background" value={cfg.bgColor} onChange={(v) => setField("bgColor", v)} />
                          <ColorSwatchField label="Card / Pill fill" value={cfg.cardBg} onChange={(v) => setField("cardBg", v)} />
                          <ColorSwatchField label="Title text" value={cfg.textColor} onChange={(v) => setField("textColor", v)} />
                          <ColorSwatchField label="Subtitle text" value={cfg.mutedColor} onChange={(v) => setField("mutedColor", v)} />
                          <ColorSwatchField label="Icon color" value={cfg.iconColor} onChange={(v) => setField("iconColor", v)} />
                          <ColorSwatchField label="Border / Divider" value={cfg.borderColor} onChange={(v) => setField("borderColor", v)} />
                        </InlineGrid>
                      </BlockStack>

                      <Divider />

                      <BlockStack gap="300">
                        <Text as="h2" variant="headingMd">
                          Placement &amp; Spacing
                        </Text>
                        <InlineGrid columns={{ xs: 1, sm: 2 }} gap="300">
                          <Select
                            label="Container mode"
                            options={[
                              { label: "Transparent (blends under Add to Cart)", value: "transparent" },
                              { label: "Framed card box", value: "card_box" },
                              { label: "Full-width color band", value: "full_band" },
                            ]}
                            value={cfg.containerMode}
                            onChange={(v) => setField("containerMode", v)}
                          />
                          <Select
                            label="Icon container"
                            options={[
                              { label: "Soft circle", value: "soft_circle" },
                              { label: "Outlined rounded box", value: "outlined" },
                              { label: "Solid filled box", value: "solid_box" },
                              { label: "Plain icon only", value: "plain" },
                            ]}
                            value={cfg.iconStyle}
                            onChange={(v) => setField("iconStyle", v)}
                          />
                          <Select
                            label="Card surface style"
                            options={[
                              { label: "Bordered", value: "bordered" },
                              { label: "Elevated shadow", value: "elevated" },
                              { label: "Flat minimal", value: "flat" },
                            ]}
                            value={cfg.cardStyle}
                            onChange={(v) => setField("cardStyle", v)}
                          />
                          <Select
                            label="Alignment"
                            options={[
                              { label: "Centered", value: "center" },
                              { label: "Left aligned", value: "left" },
                            ]}
                            value={cfg.alignment}
                            onChange={(v) => setField("alignment", v)}
                          />
                          <Select
                            label="Columns (wide screens)"
                            options={[
                              { label: "2 columns", value: "2" },
                              { label: "3 columns", value: "3" },
                              { label: "4 columns", value: "4" },
                            ]}
                            value={String(cfg.columnsDesktop)}
                            onChange={(v) => setField("columnsDesktop", parseInt(v, 10))}
                          />
                          <Select
                            label="Icon size"
                            options={[
                              { label: "Small (18px)", value: "18" },
                              { label: "Medium (20px)", value: "20" },
                              { label: "Large (24px)", value: "24" },
                            ]}
                            value={String(cfg.iconSize)}
                            onChange={(v) => setField("iconSize", parseInt(v, 10))}
                          />
                          <Select
                            label="Corner radius"
                            options={[
                              { label: "Sharp (4px)", value: "4" },
                              { label: "Balanced (12px)", value: "12" },
                              { label: "Soft (20px)", value: "20" },
                            ]}
                            value={String(cfg.radius)}
                            onChange={(v) => setField("radius", parseInt(v, 10))}
                          />
                          <Select
                            label="Vertical padding"
                            options={[
                              { label: "Tight (12px)", value: "12" },
                              { label: "Balanced (20px)", value: "20" },
                              { label: "Spacious (32px)", value: "32" },
                            ]}
                            value={String(cfg.paddingY)}
                            onChange={(v) => setField("paddingY", parseInt(v, 10))}
                          />
                        </InlineGrid>
                      </BlockStack>
                    </BlockStack>
                  )}
                </Box>
              </Tabs>
            </Card>
          </Layout.Section>

          <Layout.Section variant="oneThird">
            <div style={{ position: "sticky", top: "16px" }}>
              <BlockStack gap="400">
                <Card>
                  <BlockStack gap="300">
                    <InlineStack align="space-between" blockAlign="center">
                      <Text as="h2" variant="headingMd">
                        Live Preview
                      </Text>
                      <ButtonGroup variant="segmented">
                        <Button
                          size="slim"
                          pressed={previewMode === "desktop"}
                          onClick={() => setPreviewMode("desktop")}
                        >
                          Desktop
                        </Button>
                        <Button
                          size="slim"
                          pressed={previewMode === "mobile"}
                          onClick={() => setPreviewMode("mobile")}
                        >
                          Mobile
                        </Button>
                      </ButtonGroup>
                    </InlineStack>
                    <LivePreview cfg={cfg} mode={previewMode} />
                    <Text as="p" variant="bodySm" tone="subdued">
                      Storefront payment badges automatically reflect the store&apos;s active payment methods.
                    </Text>
                  </BlockStack>
                </Card>

                <Card>
                  <BlockStack gap="200">
                    <Text as="h2" variant="headingMd">
                      Add to Your Theme
                    </Text>
                    <Text as="p" variant="bodySm">
                      1. Open <strong>Online Store → Themes → Customize</strong>.
                    </Text>
                    <Text as="p" variant="bodySm">
                      2. Under the Product section (below Buy Buttons) or as a new page section, click <strong>Add block / Add section → Apps → TrustCraft Badges</strong>.
                    </Text>
                    <Text as="p" variant="bodySm" tone="subdued">
                      Tip: Use each block&apos;s <strong>Layout</strong>, <strong>Container</strong>, and <strong>Palette</strong> overrides to place compact pills on product pages and a wide card strip on the homepage.
                    </Text>
                  </BlockStack>
                </Card>
              </BlockStack>
            </div>
          </Layout.Section>
        </Layout>
      </BlockStack>
    </Page>
  );
}
