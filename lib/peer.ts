import type Peer from "peerjs";
import type { DataConnection, MediaConnection } from "peerjs";
import type { BackdropId, FilterId, FrameThemeId, GridFormatId } from "./studio-presets";

export type StudioMessage =
  | { type: "profile"; name: string }
  | { type: "settings"; grid: GridFormatId; theme: FrameThemeId; backdrop: BackdropId; filter: FilterId }
  | { type: "start-countdown" }
  | { type: "photo"; index: number; image: string }
  | { type: "retake-shot"; index: number }
  | { type: "reset-session" };

export interface PeerHandlers {
  onOpen?: (id: string) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onMessage?: (msg: StudioMessage) => void;
  onError?: (err: string) => void;
}

const PEER_OPTIONS = {
  host: "0.peerjs.com",
  port: 443,
  secure: true,
  path: "/",
  debug: 1,
  config: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ],
  },
};

export async function startHostSession(
  code: string,
  localStream: MediaStream,
  handlers: PeerHandlers
) {
  const { default: PeerClass } = await import("peerjs");
  const hostId = `duosnap-${code.toUpperCase()}`;
  const peer = new PeerClass(hostId, PEER_OPTIONS);

  let activeConn: DataConnection | null = null;
  let activeCall: MediaConnection | null = null;

  const bindData = (conn: DataConnection) => {
    activeConn = conn;
    conn.on("open", () => handlers.onConnected?.());
    conn.on("data", (data) => {
      if (data && typeof data === "object" && "type" in data) {
        handlers.onMessage?.(data as StudioMessage);
      }
    });
    conn.on("close", () => {
      activeConn = null;
      handlers.onDisconnected?.();
    });
  };

  peer.on("open", (id) => handlers.onOpen?.(id));
  peer.on("connection", (conn) => bindData(conn));
  peer.on("call", (call) => {
    activeCall = call;
    call.answer(localStream);
    call.on("stream", (remoteStream) => handlers.onRemoteStream?.(remoteStream));
  });
  peer.on("error", (err: { type?: string; message?: string }) => {
    if (err.type === "unavailable-id") {
      handlers.onError?.("Kode ruangan sudah dipakai. Buat kode ruangan baru.");
    } else {
      handlers.onError?.(err.message || "Gagal menghubungkan jaringan P2P.");
    }
  });

  return {
    send: (msg: StudioMessage) => {
      if (activeConn && activeConn.open) activeConn.send(msg);
    },
    replaceVideoTrack: (newTrack: MediaStreamTrack) => {
      const sender = activeCall?.peerConnection
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      if (sender) sender.replaceTrack(newTrack);
    },
    destroy: () => {
      activeConn?.close();
      activeCall?.close();
      peer.destroy();
    },
  };
}

export async function joinGuestSession(
  code: string,
  localStream: MediaStream,
  handlers: PeerHandlers
) {
  const { default: PeerClass } = await import("peerjs");
  const hostId = `duosnap-${code.toUpperCase()}`;
  const suffix = Math.random().toString(36).substring(2, 7);
  const peer: Peer = new PeerClass(`duosnap-${code.toUpperCase()}-${suffix}`, PEER_OPTIONS);

  let activeConn: DataConnection | null = null;
  let activeCall: MediaConnection | null = null;

  peer.on("open", (id) => {
    handlers.onOpen?.(id);
    const conn = peer.connect(hostId, { reliable: true });
    activeConn = conn;
    conn.on("open", () => handlers.onConnected?.());
    conn.on("data", (data) => {
      if (data && typeof data === "object" && "type" in data) {
        handlers.onMessage?.(data as StudioMessage);
      }
    });
    conn.on("close", () => {
      activeConn = null;
      handlers.onDisconnected?.();
    });

    const call = peer.call(hostId, localStream);
    if (call) {
      activeCall = call;
      call.on("stream", (remoteStream) => handlers.onRemoteStream?.(remoteStream));
    }
  });

  peer.on("call", (incoming) => {
    activeCall = incoming;
    incoming.answer(localStream);
    incoming.on("stream", (remoteStream) => handlers.onRemoteStream?.(remoteStream));
  });

  peer.on("error", (err: { type?: string; message?: string }) => {
    if (err.type === "peer-unavailable") {
      handlers.onError?.(`Ruangan ${code} belum dibuka oleh host. Pastikan kode benar.`);
    } else {
      handlers.onError?.(err.message || "Gagal tersambung ke ruangan.");
    }
  });

  return {
    send: (msg: StudioMessage) => {
      if (activeConn && activeConn.open) activeConn.send(msg);
    },
    replaceVideoTrack: (newTrack: MediaStreamTrack) => {
      const sender = activeCall?.peerConnection
        ?.getSenders()
        .find((s) => s.track?.kind === "video");
      if (sender) sender.replaceTrack(newTrack);
    },
    destroy: () => {
      activeConn?.close();
      activeCall?.close();
      peer.destroy();
    },
  };
}
