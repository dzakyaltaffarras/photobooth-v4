"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Copy,
  Check,
  FlipHorizontal2,
  ZoomIn,
  ZoomOut,
  Sparkles,
  RotateCcw,
  LogOut,
  Wifi,
  WifiOff,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
} from "lucide-react";
import {
  joinGuestSession,
  startHostSession,
  StudioMessage,
} from "@/lib/peer";
import {
  BACKDROP_PRESETS,
  BackdropId,
  FILTER_PRESETS,
  FilterId,
  FRAME_THEMES,
  FrameThemeId,
  getBackdrop,
  getFilter,
  GridFormatId,
} from "@/lib/studio-presets";
import StripEditor from "./StripEditor";

interface LiveBoothProps {
  roomCode: string;
  role: "host" | "guest";
  userName: string;
  onLeaveRoom: () => void;
}

const TOTAL_SHOTS = 4;

export default function LiveBooth({
  roomCode,
  role,
  userName,
  onLeaveRoom,
}: LiveBoothProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const controllerRef = useRef<{
    send: (msg: StudioMessage) => void;
    replaceVideoTrack: (track: MediaStreamTrack) => void;
    destroy: () => void;
  } | null>(null);

  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [cameraError, setCameraError] = useState<string>("");

  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [peerError, setPeerError] = useState<string>("");
  const [partnerName, setPartnerName] = useState<string>("Teman");
  const [copied, setCopied] = useState<boolean>(false);

  const [gridFormat, setGridFormat] = useState<GridFormatId>("1x4");
  const [frameTheme, setFrameTheme] = useState<FrameThemeId>("editorial-paper");
  const [backdropId, setBackdropId] = useState<BackdropId>("none");
  const [filterId, setFilterId] = useState<FilterId>("natural");
  const [activeControlTab, setActiveControlTab] = useState<"grid" | "bg" | "filter">("grid");

  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [flash, setFlash] = useState<boolean>(false);
  const [shotFeedback, setShotFeedback] = useState<string>("");

  const [myShots, setMyShots] = useState<string[]>([]);
  const [partnerShots, setPartnerShots] = useState<string[]>([]);

  const isMirrored = facingMode === "user";

  const applyHardwareZoomIfSupported = useCallback(async (track: MediaStreamTrack, targetZoom: number) => {
    try {
      const caps = track.getCapabilities?.() as MediaTrackCapabilities & {
        zoom?: { min: number; max: number };
      };
      if (caps?.zoom) {
        const clamped = Math.min(caps.zoom.max, Math.max(caps.zoom.min, targetZoom));
        await track.applyConstraints({
          advanced: [{ zoom: clamped } as MediaTrackConstraintSet],
        });
      }
    } catch {
      // Fallback otomatis ke digital CSS & Canvas zoom
    }
  }, []);

  const handleZoomChange = (nextZoom: number) => {
    const rounded = Math.round(nextZoom * 10) / 10;
    setZoomLevel(rounded);
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      applyHardwareZoomIfSupported(videoTrack, rounded);
    }
  };

  const handleSwitchCamera = async () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: nextFacing },
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      const newVideoTrack = newStream.getVideoTracks()[0];
      const oldVideoTrack = localStreamRef.current?.getVideoTracks()[0];

      if (localStreamRef.current && oldVideoTrack) {
        localStreamRef.current.removeTrack(oldVideoTrack);
        oldVideoTrack.stop();
        localStreamRef.current.addTrack(newVideoTrack);
      } else {
        localStreamRef.current = newStream;
      }

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = localStreamRef.current;
      }

      controllerRef.current?.replaceVideoTrack(newVideoTrack);
      setFacingMode(nextFacing);
      setZoomLevel(1);
    } catch {
      setCameraError("Kamera belakang/depan tidak tersedia di perangkat ini.");
    }
  };

  const captureInstantFrame = useCallback((): string | null => {
    const video = localVideoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return null;

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    const baseSide = Math.min(vw, vh);
    const zoomedSide = baseSide / zoomLevel;
    const sx = (vw - zoomedSide) / 2;
    const sy = (vh - zoomedSide) / 2;

    const outSize = 480;
    const canvas = document.createElement("canvas");
    canvas.width = outSize;
    canvas.height = outSize;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const bgPreset = getBackdrop(backdropId);
    if (backdropId !== "none") {
      const grad = ctx.createLinearGradient(0, 0, outSize, outSize);
      grad.addColorStop(0, bgPreset.canvasColors[0]);
      grad.addColorStop(0.5, bgPreset.canvasColors[1]);
      grad.addColorStop(1, bgPreset.canvasColors[2]);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, outSize, outSize);
    }

    ctx.save();
    if (isMirrored) {
      ctx.translate(outSize, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, sx, sy, zoomedSide, zoomedSide, 0, 0, outSize, outSize);
    ctx.restore();

    if (backdropId !== "none") {
      ctx.fillStyle = bgPreset.overlayTint;
      ctx.fillRect(0, 0, outSize, outSize);
    }

    return canvas.toDataURL("image/jpeg", 0.8);
  }, [zoomLevel, isMirrored, backdropId]);

  const executeShotSequence = useCallback(
    (shotIdx: number) => {
      setIsRunning(true);
      let count = 3;
      setCountdown(count);

      const timer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
        } else {
          clearInterval(timer);
          setCountdown(null);

          setFlash(true);
          setTimeout(() => setFlash(false), 350);

          const frameData = captureInstantFrame();
          if (frameData) {
            setMyShots((prev) => {
              const next = [...prev];
              next[shotIdx] = frameData;
              return next;
            });

            controllerRef.current?.send({
              type: "photo",
              index: shotIdx,
              image: frameData,
            });
          }

          const finishedCount = shotIdx + 1;
          setShotFeedback(`Foto ${finishedCount} dari 4 tersimpan`);

          if (finishedCount < TOTAL_SHOTS) {
            setTimeout(() => executeShotSequence(finishedCount), 1150);
          } else {
            setIsRunning(false);
          }
        }
      }, 950);
    },
    [captureInstantFrame]
  );

  useEffect(() => {
    let disposed = false;

    async function bootSession() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 720 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (disposed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        const handlers = {
          onConnected: () => {
            if (disposed) return;
            setIsConnected(true);
            setPeerError("");
            ctrl.send({ type: "profile", name: userName });
          },
          onDisconnected: () => {
            if (disposed) return;
            setIsConnected(false);
          },
          onRemoteStream: (remoteStream: MediaStream) => {
            if (disposed) return;
            setIsConnected(true);
            if (remoteVideoRef.current) {
              remoteVideoRef.current.srcObject = remoteStream;
            }
          },
          onMessage: (msg: StudioMessage) => {
            if (disposed) return;
            if (msg.type === "profile") {
              setPartnerName(msg.name || "Teman");
            } else if (msg.type === "settings") {
              setGridFormat(msg.grid);
              setFrameTheme(msg.theme);
              setBackdropId(msg.backdrop);
              setFilterId(msg.filter);
            } else if (msg.type === "start-countdown") {
              setMyShots([]);
              setPartnerShots([]);
              setShotFeedback("");
              executeShotSequence(0);
            } else if (msg.type === "photo") {
              setPartnerShots((prev) => {
                const next = [...prev];
                next[msg.index] = msg.image;
                return next;
              });
            } else if (msg.type === "retake-shot") {
              setMyShots((prev) => prev.slice(0, msg.index));
              setPartnerShots((prev) => prev.slice(0, msg.index));
              setTimeout(() => executeShotSequence(msg.index), 600);
            } else if (msg.type === "reset-session") {
              setMyShots([]);
              setPartnerShots([]);
              setShotFeedback("");
              setIsRunning(false);
              setCountdown(null);
            }
          },
          onError: (err: string) => {
            if (!disposed) setPeerError(err);
          },
        };

        const ctrl =
          role === "host"
            ? await startHostSession(roomCode, stream, handlers)
            : await joinGuestSession(roomCode, stream, handlers);

        if (disposed) {
          ctrl.destroy();
          return;
        }
        controllerRef.current = ctrl;
      } catch {
        if (!disposed) {
          setCameraError("Izin kamera ditolak. Aktifkan izin kamera di pengaturan browser.");
        }
      }
    }

    bootSession();

    return () => {
      disposed = true;
      controllerRef.current?.destroy();
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, [roomCode, role, userName, executeShotSequence]);

  const syncSettings = (
    nextGrid: GridFormatId,
    nextTheme: FrameThemeId,
    nextBackdrop: BackdropId,
    nextFilter: FilterId
  ) => {
    controllerRef.current?.send({
      type: "settings",
      grid: nextGrid,
      theme: nextTheme,
      backdrop: nextBackdrop,
      filter: nextFilter,
    });
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleStartSession = () => {
    if (!isConnected || isRunning) return;
    setMyShots([]);
    setPartnerShots([]);
    setShotFeedback("");
    controllerRef.current?.send({ type: "start-countdown" });
    executeShotSequence(0);
  };

  const handleRetakeLast = () => {
    if (!isConnected || isRunning || myShots.length === 0) return;
    const targetIdx = myShots.length - 1;
    setMyShots((prev) => prev.slice(0, targetIdx));
    setPartnerShots((prev) => prev.slice(0, targetIdx));
    controllerRef.current?.send({ type: "retake-shot", index: targetIdx });
    setTimeout(() => executeShotSequence(targetIdx), 600);
  };

  const isSessionFinished =
    myShots.filter(Boolean).length === TOTAL_SHOTS &&
    partnerShots.filter(Boolean).length === TOTAL_SHOTS;

  const activeFilter = getFilter(filterId);
  const activeBackdrop = getBackdrop(backdropId);

  if (isSessionFinished) {
    return (
      <StripEditor
        myShots={myShots}
        partnerShots={partnerShots}
        myName={userName}
        partnerName={partnerName}
        role={role}
        initialGrid={gridFormat}
        initialTheme={frameTheme}
        initialFilter={filterId}
        onRetakeAll={() => {
          setMyShots([]);
          setPartnerShots([]);
          setShotFeedback("");
          controllerRef.current?.send({ type: "reset-session" });
        }}
        onExitRoom={onLeaveRoom}
      />
    );
  }

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto p-3 sm:p-5 flex flex-col justify-between gap-3">
      {flash && (
        <div className="fixed inset-0 bg-white z-50 pointer-events-none animate-shutter" />
      )}

      <header className="studio-card rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={onLeaveRoom}
            title="Keluar ruangan"
            className="p-2 rounded-xl hover:bg-zinc-100 text-inkMuted hover:text-inkPrimary"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <div>
            <div className="text-xs font-bold text-inkPrimary flex items-center gap-1.5">
              Ruangan <span className="font-mono bg-zinc-100 px-2 py-0.5 rounded">{roomCode}</span>
            </div>
            <div className="text-[11px] text-inkMuted">
              {isConnected ? `Terhubung dengan ${partnerName}` : "Menunggu teman bergabung..."}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isConnected ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
              <Wifi className="w-3.5 h-3.5" />
              Siap
            </span>
          ) : (
            <button
              onClick={handleCopyCode}
              className="studio-btn inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-inkPrimary text-white"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Tersalin" : "Salin Kode"}
            </button>
          )}
        </div>
      </header>

      {(cameraError || peerError) && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
          {cameraError || peerError}
        </div>
      )}

      <section className="relative my-auto space-y-2.5">
        <div
          style={backdropId !== "none" ? { background: activeBackdrop.previewBg } : undefined}
          className="p-2 sm:p-3 rounded-3xl studio-card transition-all duration-300"
        >
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-zinc-900">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                style={{
                  filter: activeFilter.cssFilter,
                  transform: `${isMirrored ? "scaleX(-1)" : "scaleX(1)"} scale(${zoomLevel})`,
                }}
                className="w-full h-full object-cover transition-transform duration-150"
              />
              {backdropId !== "none" && (
                <div
                  style={{ backgroundColor: activeBackdrop.overlayTint }}
                  className="absolute inset-0 pointer-events-none"
                />
              )}
              <span className="absolute bottom-2 left-2 bg-black/65 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                {userName} (Kamu)
              </span>
            </div>

            <div className="relative aspect-square rounded-2xl overflow-hidden bg-zinc-900">
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                style={{ filter: activeFilter.cssFilter }}
                className="w-full h-full object-cover scale-x-[-1]"
              />
              {backdropId !== "none" && (
                <div
                  style={{ backgroundColor: activeBackdrop.overlayTint }}
                  className="absolute inset-0 pointer-events-none"
                />
              )}
              <span className="absolute bottom-2 right-2 bg-black/65 backdrop-blur-sm text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                {partnerName}
              </span>

              {!isConnected && (
                <div className="absolute inset-0 bg-zinc-900/85 flex flex-col items-center justify-center text-center p-4 text-white">
                  <WifiOff className="w-6 h-6 text-zinc-400 mb-1.5 animate-pulse" />
                  <p className="text-xs font-medium text-zinc-300">Menunggu kamera teman...</p>
                  <p className="font-mono text-lg font-extrabold tracking-widest mt-1 text-orange-400">
                    {roomCode}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-2xl border border-zinc-200/80">
            <button
              onClick={handleSwitchCamera}
              disabled={isRunning}
              className="studio-btn inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-inkPrimary"
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
              {facingMode === "user" ? "Kamera Depan" : "Kamera Belakang"}
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleZoomChange(Math.max(1, zoomLevel - 0.5))}
                disabled={zoomLevel <= 1 || isRunning}
                className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40"
                title="Perkecil zoom"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs font-bold w-10 text-center">
                {zoomLevel.toFixed(1)}x
              </span>
              <button
                onClick={() => handleZoomChange(Math.min(3, zoomLevel + 0.5))}
                disabled={zoomLevel >= 3 || isRunning}
                className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-40"
                title="Perbesar zoom"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {countdown !== null && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="w-24 h-24 rounded-full bg-white/95 shadow-xl border-2 border-inkPrimary flex items-center justify-center">
              <span className="font-mono text-5xl font-black text-inkPrimary">{countdown}</span>
            </div>
          </div>
        )}

        {shotFeedback && countdown === null && (
          <div className="text-center">
            <span className="inline-block text-xs font-semibold bg-inkPrimary text-white px-3 py-1 rounded-full">
              {shotFeedback}
            </span>
          </div>
        )}
      </section>

      <footer className="studio-card rounded-3xl p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-3 gap-1.5 bg-zinc-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveControlTab("grid")}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeControlTab === "grid" ? "bg-white shadow-sm text-inkPrimary" : "text-inkMuted"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Layout &amp; Tema
          </button>
          <button
            onClick={() => setActiveControlTab("bg")}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeControlTab === "bg" ? "bg-white shadow-sm text-inkPrimary" : "text-inkMuted"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Background
          </button>
          <button
            onClick={() => setActiveControlTab("filter")}
            className={`py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              activeControlTab === "filter" ? "bg-white shadow-sm text-inkPrimary" : "text-inkMuted"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Filter
          </button>
        </div>

        {activeControlTab === "grid" && (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {(["1x4", "2x2"] as GridFormatId[]).map((g) => (
                <button
                  key={g}
                  onClick={() => {
                    setGridFormat(g);
                    syncSettings(g, frameTheme, backdropId, filterId);
                  }}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition ${
                    gridFormat === g
                      ? "border-inkPrimary bg-zinc-900 text-white"
                      : "border-zinc-200 bg-zinc-50 text-inkPrimary"
                  }`}
                >
                  Grid {g === "1x4" ? "1×4 (Strip Vertikal)" : "2×2 (Kotak Kolase)"}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {FRAME_THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => {
                    setFrameTheme(t.id);
                    syncSettings(gridFormat, t.id, backdropId, filterId);
                  }}
                  className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-1.5 ${
                    frameTheme === t.id
                      ? "border-inkPrimary ring-1 ring-inkPrimary bg-zinc-50"
                      : "border-zinc-200 bg-white"
                  }`}
                >
                  <span
                    style={{ backgroundColor: t.bg, borderColor: t.border }}
                    className="w-3.5 h-3.5 rounded-full border"
                  />
                  {t.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeControlTab === "bg" && (
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BACKDROP_PRESETS.map((bg) => (
              <button
                key={bg.id}
                onClick={() => {
                  setBackdropId(bg.id);
                  syncSettings(gridFormat, frameTheme, bg.id, filterId);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                  backdropId === bg.id
                    ? "border-inkPrimary bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-inkPrimary"
                }`}
              >
                <span
                  style={{ background: bg.previewBg }}
                  className="w-4 h-4 rounded-full border border-black/10"
                />
                {bg.label}
              </button>
            ))}
          </div>
        )}

        {activeControlTab === "filter" && (
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {FILTER_PRESETS.map((flt) => (
              <button
                key={flt.id}
                onClick={() => {
                  setFilterId(flt.id);
                  syncSettings(gridFormat, frameTheme, backdropId, flt.id);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                  filterId === flt.id
                    ? "border-inkPrimary bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-inkPrimary"
                }`}
              >
                {flt.label}
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="aspect-[2/1] rounded-xl border border-zinc-200 bg-zinc-50 p-1 grid grid-cols-2 gap-1"
            >
              <div className="rounded-lg overflow-hidden bg-zinc-200/70 flex items-center justify-center">
                {myShots[idx] ? (
                  <img src={myShots[idx]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] font-mono text-zinc-400">{idx + 1}</span>
                )}
              </div>
              <div className="rounded-lg overflow-hidden bg-zinc-200/70 flex items-center justify-center">
                {partnerShots[idx] ? (
                  <img src={partnerShots[idx]} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] font-mono text-zinc-400">{idx + 1}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleStartSession}
            disabled={!isConnected || isRunning}
            className="flex-1 studio-btn bg-orange-500 hover:bg-orange-600 text-white font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm sm:text-base shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            {isRunning ? "Mengambil Foto..." : "Mulai Sesi Foto (4 Pose)"}
          </button>

          {myShots.length > 0 && !isRunning && (
            <button
              onClick={handleRetakeLast}
              disabled={!isConnected}
              className="studio-btn px-4 py-3.5 rounded-2xl border border-zinc-300 bg-white hover:bg-zinc-50 text-inkPrimary font-bold text-xs flex items-center gap-1.5"
            >
              <RotateCcw className="w-4 h-4" />
              Ulang Pose
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
