import type { SpotifyDevice } from "../types/spotify";

/** The Spotify app to play on: whatever is active, else a phone, else anything that accepts commands. */
export function pickDevice(
  devices: SpotifyDevice[],
  excludeId: string | null = null
): (SpotifyDevice & { id: string }) | null {
  const usable = devices.filter(
    (device): device is SpotifyDevice & { id: string } =>
      Boolean(device.id) && device.id !== excludeId && !device.is_restricted
  );
  return (
    usable.find((device) => device.is_active) ??
    usable.find((device) => device.type.toLowerCase() === "smartphone") ??
    usable[0] ??
    null
  );
}
