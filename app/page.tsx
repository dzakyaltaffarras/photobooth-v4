"use client";

import React, { useState } from "react";
import StudioLobby from "@/components/StudioLobby";
import LiveBooth from "@/components/LiveBooth";

export default function HomePage() {
  const [session, setSession] = useState<{
    roomCode: string;
    role: "host" | "guest";
    userName: string;
  } | null>(null);

  if (!session) {
    return (
      <StudioLobby
        onEnterRoom={(roomCode, role, userName) =>
          setSession({ roomCode, role, userName })
        }
      />
    );
  }

  return (
    <LiveBooth
      roomCode={session.roomCode}
      role={session.role}
      userName={session.userName}
      onLeaveRoom={() => setSession(null)}
    />
  );
}
