export type GridFormatId = "1x4" | "2x2";

export type FrameThemeId =
  | "editorial-paper"
  | "midnight-film"
  | "sage-breeze"
  | "peach-milk"
  | "daily-gazette"
  | "cyber-grid";

export type BackdropId =
  | "none"
  | "sunset-sky"
  | "city-lights"
  | "cozy-cafe"
  | "pastel-cloud"
  | "starry-night";

export type FilterId =
  | "natural"
  | "bw-noir"
  | "warm-sepia"
  | "vintage-film"
  | "cool-breeze"
  | "bright-pop"
  | "soft-fade"
  | "peach-glow";

export interface BackdropPreset {
  id: BackdropId;
  label: string;
  previewBg: string;
  canvasColors: [string, string, string];
  overlayTint: string;
}

export interface FilterPreset {
  id: FilterId;
  label: string;
  cssFilter: string;
  tint?: string;
}

export interface FrameThemePreset {
  id: FrameThemeId;
  label: string;
  bg: string;
  text: string;
  subtext: string;
  border: string;
  badge: string;
}

export const BACKDROP_PRESETS: BackdropPreset[] = [
  {
    id: "none",
    label: "Asli",
    previewBg: "linear-gradient(135deg, #F4F4F5, #E4E4E7)",
    canvasColors: ["#18181B", "#27272A", "#18181B"],
    overlayTint: "rgba(0,0,0,0)",
  },
  {
    id: "sunset-sky",
    label: "Senja",
    previewBg: "linear-gradient(135deg, #FDBA74, #F472B6, #818CF8)",
    canvasColors: ["#FDBA74", "#F472B6", "#6366F1"],
    overlayTint: "rgba(251, 146, 60, 0.14)",
  },
  {
    id: "city-lights",
    label: "Malam Kota",
    previewBg: "linear-gradient(135deg, #0F172A, #1E3A8A, #F59E0B)",
    canvasColors: ["#090D16", "#1E293B", "#312E81"],
    overlayTint: "rgba(56, 189, 248, 0.12)",
  },
  {
    id: "cozy-cafe",
    label: "Kafe Hangat",
    previewBg: "linear-gradient(135deg, #D6CCC2, #E3D5CA, #B08968)",
    canvasColors: ["#EDE0D4", "#DDB892", "#B08968"],
    overlayTint: "rgba(180, 130, 90, 0.14)",
  },
  {
    id: "pastel-cloud",
    label: "Awan Pastel",
    previewBg: "linear-gradient(135deg, #BAE6FD, #FBCFE8, #FEF08A)",
    canvasColors: ["#BAE6FD", "#FCE7F3", "#FEF9C3"],
    overlayTint: "rgba(244, 114, 182, 0.1)",
  },
  {
    id: "starry-night",
    label: "Galaksi",
    previewBg: "linear-gradient(135deg, #1E1B4B, #4C1D95, #0F172A)",
    canvasColors: ["#0F172A", "#311042", "#1E1B4B"],
    overlayTint: "rgba(167, 139, 250, 0.14)",
  },
];

export const FILTER_PRESETS: FilterPreset[] = [
  { id: "natural", label: "Asli", cssFilter: "contrast(103%) saturate(108%)" },
  { id: "bw-noir", label: "Hitam Putih", cssFilter: "grayscale(100%) contrast(122%)" },
  { id: "warm-sepia", label: "Sepia", cssFilter: "sepia(65%) contrast(106%) brightness(102%)" },
  {
    id: "vintage-film",
    label: "Vintage",
    cssFilter: "contrast(112%) saturate(118%) sepia(22%) brightness(103%)",
    tint: "rgba(255, 224, 178, 0.12)",
  },
  {
    id: "cool-breeze",
    label: "Sejuk",
    cssFilter: "contrast(105%) saturate(105%) hue-rotate(8deg) brightness(104%)",
    tint: "rgba(186, 230, 253, 0.14)",
  },
  {
    id: "bright-pop",
    label: "Cerah",
    cssFilter: "brightness(110%) contrast(108%) saturate(122%)",
  },
  {
    id: "soft-fade",
    label: "Pudar",
    cssFilter: "contrast(90%) brightness(108%) saturate(88%)",
    tint: "rgba(244, 244, 245, 0.15)",
  },
  {
    id: "peach-glow",
    label: "Peach",
    cssFilter: "brightness(106%) saturate(116%) sepia(12%)",
    tint: "rgba(255, 183, 178, 0.16)",
  },
];

export const FRAME_THEMES: FrameThemePreset[] = [
  {
    id: "editorial-paper",
    label: "Klasik Putih",
    bg: "#FFFFFF",
    text: "#18181B",
    subtext: "#71717A",
    border: "#E4E4E7",
    badge: "Clean",
  },
  {
    id: "midnight-film",
    label: "Roll Film",
    bg: "#141416",
    text: "#FAFAFA",
    subtext: "#A1A1AA",
    border: "#27272A",
    badge: "35mm",
  },
  {
    id: "sage-breeze",
    label: "Sage Mint",
    bg: "#E6F4EA",
    text: "#14532D",
    subtext: "#166534",
    border: "#BBF7D0",
    badge: "Fresh",
  },
  {
    id: "peach-milk",
    label: "Blush Cream",
    bg: "#FFF1F2",
    text: "#881337",
    subtext: "#BE123C",
    border: "#FECDD3",
    badge: "Sweet",
  },
  {
    id: "daily-gazette",
    label: "Koran Harian",
    bg: "#F5F2EB",
    text: "#1C1917",
    subtext: "#57534E",
    border: "#D6D3D1",
    badge: "Press",
  },
  {
    id: "cyber-grid",
    label: "Cobalt Retro",
    bg: "#EFF6FF",
    text: "#1E3A8A",
    subtext: "#1D4ED8",
    border: "#BFDBFE",
    badge: "Y2K",
  },
];

export const STICKER_EMOJIS = [
  "✨", "💖", "🌸", "🎀", "🧸", "🐱",
  "🦋", "🍓", "☁️", "🌙", "🔥", "✌️",
  "💌", "🎧", "📷", "⭐", "🍀", "🫶",
];

export function getBackdrop(id: BackdropId): BackdropPreset {
  return BACKDROP_PRESETS.find((b) => b.id === id) || BACKDROP_PRESETS[0];
}

export function getFilter(id: FilterId): FilterPreset {
  return FILTER_PRESETS.find((f) => f.id === id) || FILTER_PRESETS[0];
}

export function getFrameTheme(id: FrameThemeId): FrameThemePreset {
  return FRAME_THEMES.find((t) => t.id === id) || FRAME_THEMES[0];
}
