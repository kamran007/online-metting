"use client";

import { useEffect, useRef, useState } from "react";
import {
  useConnectionState,
  useLocalParticipant,
  useRoomContext,
} from "@livekit/components-react";
import { ConnectionState, MediaDeviceFailure, RoomEvent } from "livekit-client";

// Which inputs this computer has: null until known, and updated when something
// is plugged in or removed.
export function useAvailableDevices() {
  const [devices, setDevices] = useState(null);
  useEffect(() => {
    const media = navigator.mediaDevices;
    const refresh = async () => {
      try {
        const kinds = (await media.enumerateDevices()).map((d) => d.kind);
        setDevices({
          microphone: kinds.includes("audioinput"),
          camera: kinds.includes("videoinput"),
        });
      } catch {
        // No media support at all (e.g. a page opened over plain http).
        setDevices({ microphone: false, camera: false });
      }
    };
    refresh();
    media?.addEventListener?.("devicechange", refresh);
    return () => media?.removeEventListener?.("devicechange", refresh);
  }, []);
  return devices;
}

// Turns on the mic and camera after joining, each on its own, so a missing or
// blocked device never stops someone from watching. Render inside <LiveKitRoom>.
export function MeetingDevices({ devices }) {
  const room = useRoomContext();
  const connected = useConnectionState() === ConnectionState.Connected;
  const { isMicrophoneEnabled, isCameraEnabled } = useLocalParticipant();
  const started = useRef(false);
  const [failures, setFailures] = useState({});
  const [dismissed, setDismissed] = useState(null);

  useEffect(() => {
    if (!connected || !devices || started.current) return;
    started.current = true;
    const me = room.localParticipant;
    const failed = (device) => (error) =>
      setFailures((f) => ({ ...f, [device]: error }));
    if (devices.microphone) me.setMicrophoneEnabled(true).catch(failed("microphone"));
    if (devices.camera) me.setCameraEnabled(true).catch(failed("camera"));
  }, [connected, devices, room]);

  // Failures when someone presses the mic/camera button later on.
  useEffect(() => {
    const onError = (error, kind) => {
      const device = { audioinput: "microphone", videoinput: "camera" }[kind];
      if (device) setFailures((f) => ({ ...f, [device]: error }));
    };
    room.on(RoomEvent.MediaDevicesError, onError);
    return () => room.off(RoomEvent.MediaDevicesError, onError);
  }, [room]);

  const problems = devices
    ? [
        !isMicrophoneEnabled && describe("microphone", devices, failures),
        !isCameraEnabled && describe("camera", devices, failures),
      ].filter(Boolean)
    : [];
  const message =
    devices && !devices.microphone && !devices.camera
      ? "No microphone or camera found."
      : problems.join(" ");

  if (!message || message === dismissed) return null;
  return (
    <div
      role="status"
      className="flex items-center justify-between gap-3 border-b border-white/10 bg-gray-900 px-4 py-2 text-sm text-gray-200"
    >
      <p>{message} You can still watch, listen and chat.</p>
      <button
        onClick={() => setDismissed(message)}
        aria-label="Dismiss"
        className="rounded-md px-2 py-1 text-gray-300 hover:bg-white/10"
      >
        ✕
      </button>
    </div>
  );
}

function describe(device, devices, failures) {
  if (!devices[device]) return `No ${device} found.`;
  if (!failures[device]) return null;
  switch (MediaDeviceFailure.getFailure(failures[device])) {
    case MediaDeviceFailure.NotFound:
      return `No ${device} found.`;
    case MediaDeviceFailure.PermissionDenied:
      return `Your ${device} is blocked. Allow it in the browser to use it.`;
    case MediaDeviceFailure.DeviceInUse:
      return `Your ${device} is being used by another app.`;
    default:
      return `Your ${device} couldn't start.`;
  }
}
