"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Pencil, Check, X, RotateCcw } from "lucide-react";
import { SITE_CREDITS } from "@/lib/credits";

interface CustomCredits {
  createdBy: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  copyrightText: string;
}

const STORAGE_KEY = "duo_snap_custom_credits_v1";

export default function CreditsFooter() {
  const [credits, setCredits] = useState<CustomCredits>({
    createdBy: SITE_CREDITS.createdBy,
    instagramHandle: SITE_CREDITS.instagramHandle,
    instagramUrl: SITE_CREDITS.instagramUrl,
    tiktokHandle: SITE_CREDITS.tiktokHandle,
    tiktokUrl: SITE_CREDITS.tiktokUrl,
    copyrightText: SITE_CREDITS.copyrightText,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<CustomCredits>(credits);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CustomCredits;
        setCredits(parsed);
        setDraft(parsed);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSave = () => {
    const updated: CustomCredits = {
      createdBy: draft.createdBy.trim() || SITE_CREDITS.createdBy,
      instagramHandle: draft.instagramHandle.trim() || SITE_CREDITS.instagramHandle,
      instagramUrl:
        draft.instagramUrl.trim() ||
        `https://instagram.com/${draft.instagramHandle.replace(/^@/, "").trim()}`,
      tiktokHandle: draft.tiktokHandle.trim() || SITE_CREDITS.tiktokHandle,
      tiktokUrl:
        draft.tiktokUrl.trim() ||
        `https://tiktok.com/@${draft.tiktokHandle.replace(/^@/, "").trim()}`,
      copyrightText: draft.copyrightText.trim() || SITE_CREDITS.copyrightText,
    };
    setCredits(updated);
    setDraft(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setIsEditing(false);
  };

  const handleResetDefault = () => {
    const def: CustomCredits = {
      createdBy: SITE_CREDITS.createdBy,
      instagramHandle: SITE_CREDITS.instagramHandle,
      instagramUrl: SITE_CREDITS.instagramUrl,
      tiktokHandle: SITE_CREDITS.tiktokHandle,
      tiktokUrl: SITE_CREDITS.tiktokUrl,
      copyrightText: SITE_CREDITS.copyrightText,
    };
    setCredits(def);
    setDraft(def);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setIsEditing(false);
  };

  return (
    <footer className="w-full border-t border-zinc-200/80 bg-white/80 backdrop-blur-sm mt-6">
      <div className="max-w-4xl mx-auto px-4 py-4 space-y-3">
        {!isEditing ? (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs text-inkMuted">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1">
              <span className="font-semibold text-inkPrimary">
                Created by <span className="text-orange-600">{credits.createdBy}</span>
              </span>

              <span className="text-zinc-300">•</span>

              <a
                href={credits.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-inkPrimary hover:text-pink-600 transition"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                {credits.instagramHandle}
              </a>

              <span className="text-zinc-300">•</span>

              <a
                href={credits.tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-inkPrimary hover:text-zinc-950 transition"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                </svg>
                {credits.tiktokHandle}
              </a>
            </div>

            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-[11px] text-inkMuted">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                © {SITE_CREDITS.copyrightYear} {SITE_CREDITS.appName}. {credits.copyrightText}
              </span>
              <button
                onClick={() => setIsEditing(true)}
                title="Edit info kredit"
                className="p-1.5 rounded-lg border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-inkMuted hover:text-inkPrimary transition"
              >
                <Pencil className="w-3 h-3" />
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-inkPrimary">
                Edit Kredit &amp; Akun Sosial Media
              </span>
              <span className="text-[11px] text-inkMuted">
                Untuk permanen ke semua pengunjung, edit juga file <code className="bg-zinc-200 px-1 rounded">lib/credits.ts</code>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-inkMuted mb-1">
                  Created By
                </label>
                <input
                  type="text"
                  value={draft.createdBy}
                  onChange={(e) => setDraft({ ...draft, createdBy: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-inkMuted mb-1">
                  Akun Instagram
                </label>
                <input
                  type="text"
                  placeholder="@username"
                  value={draft.instagramHandle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      instagramHandle: e.target.value,
                      instagramUrl: `https://instagram.com/${e.target.value.replace(/^@/, "")}`,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-inkMuted mb-1">
                  Akun TikTok
                </label>
                <input
                  type="text"
                  placeholder="@username"
                  value={draft.tiktokHandle}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      tiktokHandle: e.target.value,
                      tiktokUrl: `https://tiktok.com/@${e.target.value.replace(/^@/, "")}`,
                    })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-inkMuted mb-1">
                Keterangan Hak Cipta
              </label>
              <input
                type="text"
                value={draft.copyrightText}
                onChange={(e) => setDraft({ ...draft, copyrightText: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                onClick={handleResetDefault}
                className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-inkMuted hover:text-inkPrimary flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Reset Default
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-lg border border-zinc-300 bg-white text-xs font-semibold text-inkPrimary flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Batal
              </button>
              <button
                onClick={handleSave}
                className="px-3.5 py-1.5 rounded-lg bg-inkPrimary text-white text-xs font-bold flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Simpan Perubahan
              </button>
            </div>
          </div>
        )}
      </div>
    </footer>
  );
}
