// Browsers can't tell a laptop from a desktop PC, so there are only two types.
// iPads report themselves as Macs, but Macs have no touch screen.
export function getDeviceType() {
  const ua = navigator.userAgent;
  const isMobile =
    navigator.userAgentData?.mobile ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  return isMobile ? "mobile" : "laptop";
}
