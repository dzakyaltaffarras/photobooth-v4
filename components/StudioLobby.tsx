"use client";

import React, { useState } from "react";
import { Camera, Users, ArrowRight, Sparkles } from "lucide-react";

interface StudioLobbyProps {
  onEnterRoom: (roomCode: string, role: "host" | "guest", userName: string) => void;
}

function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export default function StudioLobby({ onEnterRoom }: StudioLobbyProps) {
  const [userName, setUserName] = useState<string>("");
  const [joinCode, setJoinCode] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleCreate = () => {
    const cleanName = userName.trim() || "Kamu";
    onEnterRoom(generateRoomCode(), "host", cleanName);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = joinCode.trim().toUpperCase();
    if (cleanCode.length < 4) {
      setError("Masukkan kode ruangan 6 karakter dari temanmu.");
      return;
    }
    const cleanName = userName.trim() || "Teman";
    onEnterRoom(cleanCode, "guest", cleanName);
  };

  return (
    <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accentMint border border-emerald-200 text-emerald-900 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            Live Virtual Photobooth
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-inkPrimary">
            Duo Snap Studio
          </h1>
          <p className="text-sm text-inkMuted">
            Video call sambil foto strip bareng jarak jauh — real-time, anti-delay, langsung simpan.
          </p>
        </div>

        <div className="studio-card rounded-3xl p-5 sm:p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-inkMuted mb-1.5">
              Nama Tampilan Kamu
            </label>
            <input
              type="text"
              maxLength={18}
              placeholder="Contoh: Kyy"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/60 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-inkPrimary"
            />
          </div>

          <button
            onClick={handleCreate}
            className="w-full studio-btn bg-inkPrimary hover:bg-zinc-800 text-white rounded-2xl p-4 flex items-center justify-between text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                <Camera className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="font-bold text-sm sm:text-base">Buat Ruangan Baru</div>
                <div className="text-xs text-zinc-300">Undang teman dengan kode 6 digit</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-zinc-300" />
          </button>

          <div className="relative flex items-center justify-center">
            <div className="border-t border-zinc-200 w-full" />
            <span className="bg-white px-3 text-xs font-medium text-inkMuted">atau gabung</span>
            <div className="border-t border-zinc-200 w-full" />
          </div>

          <form onSubmit={handleJoin} className="space-y-2.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-inkMuted">
              Sudah Punya Kode Ruangan?
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                placeholder="KODE 6 DIGIT"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(e.target.value.toUpperCase());
                  setError("");
                }}
                className="flex-1 px-3.5 py-2.5 rounded-xl border border-zinc-300 bg-zinc-50/60 font-mono text-sm font-bold tracking-widest uppercase focus:outline-none focus:ring-2 focus:ring-inkPrimary"
              />
              <button
                type="submit"
                className="studio-btn px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm flex items-center gap-1.5"
              >
                <Users className="w-4 h-4" />
                Gabung
              </button>
            </div>
            {error && <p className="text-xs font-medium text-red-600">{error}</p>}
          </form>
        </div>

        <p className="text-center text-xs text-inkMuted">
          Gunakan Google Chrome (Android) atau Safari (iPhone) agar akses kamera depan &amp; belakang berjalan lancar.
        </p>
      </div>
    </main>
  );
}
