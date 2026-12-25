import { NextResponse } from "next/server";
import { createRoomCode, isCreatePassword } from "@/lib/roomCode";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// POST /api/rooms { password } -> { room }
// The only way to get a meeting code that /api/token will accept.
export async function POST(req) {
  if (!process.env.MEETING_CREATE_PASSWORD || !process.env.LIVEKIT_API_SECRET) {
    console.error("Set MEETING_CREATE_PASSWORD and LIVEKIT_API_SECRET to create meetings.");
    return NextResponse.json(
      { error: "Creating meetings isn't set up on this server yet." },
      { status: 500 }
    );
  }
  const body = await req.json().catch(() => null);
  if (!isCreatePassword(body?.password)) {
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  return NextResponse.json({ room: createRoomCode() });
}
