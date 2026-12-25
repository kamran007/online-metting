"use client";

import { useState } from "react";
import { useLocalParticipant, useParticipants } from "@livekit/components-react";

// A raised hand is stored as a LiveKit participant attribute (the time it was
// raised), so people who join later see it too. Empty means the hand is down.
export const handRaisedAt = (participant) =>
  Number(participant.attributes?.handRaisedAt) || 0;

// All components here must be rendered inside <LiveKitRoom>.
export function RaiseHandButton() {
  useParticipants(); // re-render when attributes change
  const { localParticipant } = useLocalParticipant();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const raised = handRaisedAt(localParticipant) > 0;
  const label = failed ? "Try again" : raised ? "Lower hand" : "Raise hand";

  const toggle = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await localParticipant.setAttributes({
        handRaisedAt: raised ? "" : String(Date.now()),
      });
    } catch (e) {
      console.error("Couldn't change raised hand:", e);
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      onClick={toggle}
      disabled={busy}
      aria-label={label}
      title={label}
      className={`rounded-md px-3 py-1 text-sm ring-1 ${
        raised
          ? "bg-amber-400 text-gray-900 ring-amber-400 hover:bg-amber-300"
          : "bg-white/5 text-gray-300 ring-white/10 hover:bg-white/10"
      }`}
    >
      ✋<span className="ml-1.5 hidden sm:inline">{label}</span>
    </button>
  );
}

// Tells everyone else who wants to speak, first hand raised first.
export function RaisedHandsNotice() {
  const names = useParticipants()
    .filter((p) => !p.isLocal && handRaisedAt(p))
    .sort((a, b) => handRaisedAt(a) - handRaisedAt(b))
    .map((p) => p.name || "Guest");

  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-0 top-3 z-[5] flex justify-center px-4"
    >
      {names.length > 0 && (
        <p className="max-w-full truncate rounded-full bg-amber-400 px-4 py-1.5 text-sm font-medium text-gray-900 shadow-lg">
          ✋ {describe(names)} to speak
        </p>
      )}
    </div>
  );
}

function describe(names) {
  if (names.length === 1) return `${names[0]} wants`;
  if (names.length === 2) return `${names[0]} and ${names[1]} want`;
  return `${names[0]} and ${names.length - 1} others want`;
}
