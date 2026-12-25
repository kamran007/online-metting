"use client";

import { useParticipantAttributes, useParticipants } from "@livekit/components-react";
import { handRaisedAt } from "@/components/RaiseHand";

const DEVICES = {
  mobile: { icon: "📱", label: "Mobile" },
  laptop: { icon: "💻", label: "Laptop / PC" },
};
const UNKNOWN_DEVICE = { icon: "❔", label: "Unknown device" };

// Both components must be rendered inside <LiveKitRoom>.
export function ParticipantsButton({ open, onClick }) {
  const participants = useParticipants();
  return (
    <button
      onClick={onClick}
      aria-expanded={open}
      aria-controls="participants-panel"
      className="rounded-md bg-white/5 px-3 py-1 text-sm text-gray-300 ring-1 ring-white/10 hover:bg-white/10"
    >
      Participants ({participants.length})
    </button>
  );
}

// Raised hands first (earliest at the top), then everyone else in join order.
const byRaisedHand = (a, b) =>
  (handRaisedAt(a) || Infinity) === (handRaisedAt(b) || Infinity)
    ? 0
    : (handRaisedAt(a) || Infinity) - (handRaisedAt(b) || Infinity);

export function ParticipantsPanel({ onClose }) {
  const participants = [...useParticipants()].sort(byRaisedHand);
  return (
    <aside
      id="participants-panel"
      aria-label="Participants"
      className="absolute inset-y-0 right-0 z-10 flex w-72 max-w-full flex-col border-l border-white/10 bg-gray-900 md:static md:shrink-0"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <h2 className="font-semibold text-white">
          Participants ({participants.length})
        </h2>
        <button
          onClick={onClose}
          aria-label="Close participants"
          className="rounded-md px-2 py-1 text-gray-300 hover:bg-white/10"
        >
          ✕
        </button>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto p-2">
        {participants.map((p) => (
          <ParticipantRow key={p.sid || p.identity} participant={p} />
        ))}
      </ul>
    </aside>
  );
}

function ParticipantRow({ participant }) {
  const { attributes } = useParticipantAttributes({ participant });
  const device = DEVICES[attributes?.device] || UNKNOWN_DEVICE;
  return (
    <li className="flex items-center gap-3 rounded-lg px-2 py-2">
      <span className="w-8 shrink-0 text-center text-xl" aria-hidden="true">
        {device.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-white">
          {participant.name || "Guest"}
          {participant.isLocal && <span className="text-gray-400"> (You)</span>}
        </p>
        <p className="text-xs text-gray-400">{device.label}</p>
      </div>
      {handRaisedAt(participant) > 0 && (
        <span role="img" aria-label="Hand raised" title="Wants to speak">
          ✋
        </span>
      )}
    </li>
  );
}
