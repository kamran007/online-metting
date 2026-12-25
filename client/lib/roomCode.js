import { createHash, createHmac, randomInt, timingSafeEqual } from "crypto";

// SERVER ONLY. Meeting codes look like "abc-defg-hij-<signature>". The signature
// proves this server created the code, so /api/token can refuse made-up codes
// without needing a database. server/index.js has a matching isValidRoomCode.
const SECRET = process.env.LIVEKIT_API_SECRET;

const letters = (n) =>
  Array.from({ length: n }, () => String.fromCharCode(97 + randomInt(26))).join("");

const sign = (id) =>
  createHmac("sha256", SECRET).update(`meet-room:${id}`).digest("hex").slice(0, 12);

export function createRoomCode() {
  const id = `${letters(3)}-${letters(4)}-${letters(3)}`;
  return `${id}-${sign(id)}`;
}

export function isValidRoomCode(code) {
  const match = /^([a-z]{3}-[a-z]{4}-[a-z]{3})-([0-9a-f]{12})$/.exec(code);
  if (!match || !SECRET) return false;
  return timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])));
}

// Compares hashes so the check takes the same time however close the guess is.
export function isCreatePassword(input) {
  const expected = process.env.MEETING_CREATE_PASSWORD;
  if (!expected || typeof input !== "string") return false;
  const hash = (s) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(input), hash(expected));
}
