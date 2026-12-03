"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Download,
  RotateCcw,
  PlusCircle,
  Sparkles,
  Sliders,
  Sticker,
  Trash2,
} from "lucide-react";
import {
  FILTER_PRESETS,
  FilterId,
  FRAME_THEMES,
  FrameThemeId,
  getFilter,
  getFrameTheme,
  GridFormatId,
  STICKER_EMOJIS,
} from "@/lib/studio-presets";
import { SITE_CREDITS } from "@/lib/credits";

interface PlacedSticker {
  id: string;
  emoji: string;
  xRatio: number;
  yRatio: number;
  size: number;
}

interface StripEditorProps {
  myShots: string[];
  partnerShots: string[];
  myName: string;
  partnerName: string;
  role: "host" | "guest";
  initialGrid: GridFormatId;
  initialTheme: FrameThemeId;
  initialFilter: FilterId;
  onRetakeAll: () => void;
  onExitRoom: () => void;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function StripEditor({
  myShots,
  partnerShots,
  myName,
  partnerName,
  role,
  initialGrid,
  initialTheme,
  initialFilter,
  onRetakeAll,
  onExitRoom,
}: StripEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>("");

  const [grid, setGrid] = useState<GridFormatId>(initialGrid);
  const [themeId, setThemeId] = useState<FrameThemeId>(initialTheme);
  const [filterId, setFilterId] = useState<FilterId>(initialFilter);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);

  const leftShots = role === "host" ? myShots : partnerShots;
  const rightShots = role === "host" ? partnerShots : myShots;
  const leftLabel = role === "host" ? myName : partnerName;
  const rightLabel = role === "host" ? partnerName : myName;

  useEffect(() => {
    let active = true;

    async function renderStrip() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const theme = getFrameTheme(themeId);
      const filter = getFilter(filterId);
      const dateText = new Date().toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      const is2x2 = grid === "2x2";
      const WIDTH = is2x2 ? 920 : 620;
      const PAD = 32;
      const HEADER_H = 88;
      const FOOTER_H = 74;
      const GAP = 16;

      let HEIGHT = 0;
      let pairW = 0;
      let pairH = 0;

      if (is2x2) {
        pairW = Math.floor((WIDTH - PAD * 2 - GAP) / 2);
        pairH = Math.floor(pairW * 0.56);
        HEIGHT = HEADER_H + pairH * 2 + GAP + FOOTER_H;
      } else {
        pairW = WIDTH - PAD * 2;
        pairH = Math.floor(pairW * 0.52);
        HEIGHT = HEADER_H + pairH * 4 + GAP * 3 + FOOTER_H;
      }

      canvas.width = WIDTH;
      canvas.height = HEIGHT;

      ctx.fillStyle = theme.bg;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);

      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 10, WIDTH - 20, HEIGHT - 20);

      ctx.fillStyle = theme.text;
      ctx.font = "800 26px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(SITE_CREDITS.appName.toUpperCase(), PAD, 50);

      ctx.fillStyle = theme.subtext;
      ctx.font = "600 14px ui-monospace, monospace";
      ctx.textAlign = "right";
      ctx.fillText(dateText.toUpperCase(), WIDTH - PAD, 48);

      if (themeId === "daily-gazette") {
        ctx.strokeStyle = theme.text;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(PAD, 66);
        ctx.lineTo(WIDTH - PAD, 66);
        ctx.stroke();
      }

      for (let i = 0; i < 4; i++) {
        let cellX = PAD;
        let cellY = HEADER_H + i * (pairH + GAP);

        if (is2x2) {
          const col = i % 2;
          const row = Math.floor(i / 2);
          cellX = PAD + col * (pairW + GAP);
          cellY = HEADER_H + row * (pairH + GAP);
        }

        const halfW = Math.floor((pairW - 6) / 2);

        ctx.fillStyle = theme.border;
        ctx.beginPath();
        ctx.roundRect(cellX - 3, cellY - 3, pairW + 6, pairH + 6, 12);
        ctx.fill();

        if (leftShots[i]) {
          const imgL = await loadImg(leftShots[i]);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(cellX, cellY, halfW, pairH, [10, 0, 0, 10]);
          ctx.clip();
          ctx.filter = filter.cssFilter;
          ctx.drawImage(imgL, cellX, cellY, halfW, pairH);
          ctx.filter = "none";
          if (filter.tint) {
            ctx.fillStyle = filter.tint;
            ctx.fillRect(cellX, cellY, halfW, pairH);
          }
          ctx.restore();
        }

        if (rightShots[i]) {
          const imgR = await loadImg(rightShots[i]);
          const rx = cellX + halfW + 6;
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(rx, cellY, halfW, pairH, [0, 10, 10, 0]);
          ctx.clip();
          ctx.filter = filter.cssFilter;
          ctx.drawImage(imgR, rx, cellY, halfW, pairH);
          ctx.filter = "none";
          if (filter.tint) {
            ctx.fillStyle = filter.tint;
            ctx.fillRect(rx, cellY, halfW, pairH);
          }
          ctx.restore();
        }
      }

      ctx.fillStyle = theme.text;
      ctx.font = "700 15px ui-sans-serif, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`${leftLabel}  ×  ${rightLabel}`, WIDTH / 2, HEIGHT - 36);

      ctx.fillStyle = theme.subtext;
      ctx.font = "500 11px ui-monospace, monospace";
      ctx.fillText(
        `${SITE_CREDITS.appName.toUpperCase()} • BY ${SITE_CREDITS.createdBy.toUpperCase()}`,
        WIDTH / 2,
        HEIGHT - 16
      );

      for (const st of stickers) {
        ctx.font = `${st.size}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(st.emoji, st.xRatio * WIDTH, st.yRatio * HEIGHT);
      }

      if (active) {
        setPreviewUrl(canvas.toDataURL("image/png"));
      }
    }

    renderStrip();
    return () => {
      active = false;
    };
  }, [leftShots, rightShots, leftLabel, rightLabel, grid, themeId, filterId, stickers]);

  const handleAddSticker = (emoji: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const next: PlacedSticker = {
      id,
      emoji,
      xRatio: 0.25 + Math.random() * 0.5,
      yRatio: 0.25 + Math.random() * 0.5,
      size: 46,
    };
    setStickers((prev) => [...prev, next]);
    setSelectedStickerId(id);
  };

  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!selectedStickerId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width;
    const yRatio = (e.clientY - rect.top) / rect.height;
    setStickers((prev) =>
      prev.map((s) => (s.id === selectedStickerId ? { ...s, xRatio, yRatio } : s))
    );
  };

  const handleDownload = () => {
    if (!previewUrl) return;
    const a = document.createElement("a");
    a.href = previewUrl;
    a.download = `duo-snap-${grid}-${Date.now()}.png`;
    a.click();
  };

  return (
    <div className="flex-1 max-w-3xl w-full mx-auto p-3 sm:p-6 flex flex-col justify-center">
      <div className="studio-card rounded-3xl p-4 sm:p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-inkPrimary flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-orange-500" />
              Studio Strip Editor
            </h2>
            <p className="text-xs text-inkMuted">
              Atur grid, tema bingkai, filter, dan klik stiker lalu ketuk foto untuk memindahkannya.
            </p>
          </div>
        </div>

        <div className="bg-zinc-100/90 rounded-2xl p-4 flex justify-center border border-zinc-200">
          <canvas ref={canvasRef} className="hidden" />
          {previewUrl && (
            <div
              onClick={handlePreviewClick}
              title="Ketuk untuk menempatkan stiker terpilih"
              className="relative cursor-crosshair select-none"
            >
              <img
                src={previewUrl}
                alt="Hasil Photobooth"
                className="max-h-[50vh] w-auto rounded-lg shadow-xl"
              />
            </div>
          )}
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-inkMuted flex items-center gap-1.5">
              <Sliders className="w-3.5 h-3.5" /> Format &amp; Tema Bingkai
            </span>
            <div className="flex gap-1.5">
              {(["1x4", "2x2"] as GridFormatId[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGrid(g)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold border ${
                    grid === g
                      ? "bg-inkPrimary text-white border-inkPrimary"
                      : "bg-white text-inkPrimary border-zinc-300"
                  }`}
                >
                  {g === "1x4" ? "1×4 Strip" : "2×2 Grid"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {FRAME_THEMES.map((t) => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                  themeId === t.id
                    ? "border-inkPrimary bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-inkPrimary"
                }`}
              >
                <span
                  style={{ backgroundColor: t.bg }}
                  className="w-3 h-3 rounded-full border border-zinc-400"
                />
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-bold uppercase tracking-wider text-inkMuted">
            Filter Warna
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {FILTER_PRESETS.map((flt) => (
              <button
                key={flt.id}
                onClick={() => setFilterId(flt.id)}
                className={`shrink-0 px-3 py-1 rounded-xl border text-xs font-semibold ${
                  filterId === flt.id
                    ? "border-inkPrimary bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-inkPrimary"
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-inkMuted flex items-center gap-1.5">
              <Sticker className="w-3.5 h-3.5" /> Tambah Stiker
            </span>
            {stickers.length > 0 && (
              <button
                onClick={() => {
                  setStickers([]);
                  setSelectedStickerId(null);
                }}
                className="text-xs font-semibold text-red-600 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Hapus Stiker
              </button>
            )}
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {STICKER_EMOJIS.map((em) => (
              <button
                key={em}
                onClick={() => handleAddSticker(em)}
                className="shrink-0 w-9 h-9 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-lg flex items-center justify-center"
              >
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <button
            onClick={handleDownload}
            disabled={!previewUrl}
            className="w-full studio-btn bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-5 rounded-2xl flex items-center justify-center gap-2 text-sm sm:text-base shadow-sm"
          >
            <Download className="w-5 h-5" />
            Simpan Foto PNG HD
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={onRetakeAll}
              className="studio-btn py-3 px-4 rounded-xl border border-zinc-300 bg-white hover:bg-zinc-50 text-inkPrimary font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Foto Ulang
            </button>

            <button
              onClick={onExitRoom}
              className="studio-btn py-3 px-4 rounded-xl bg-inkPrimary hover:bg-zinc-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              Ruangan Baru
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
