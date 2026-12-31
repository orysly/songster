import { useCallback, useEffect, useRef, useState } from "react";
import { getValidAccessToken } from "../services/spotifyAuth";
import { listDevices, pausePlayback, startPlayback, transferPlayback } from "../services/spotifyApi";
import { createSpotifyPlayer } from "../services/spotifyPlayback";
import type { PlaybackError, SpotifyPlayer } from "../types/spotify";
import { pickDevice } from "../utils/devices";

const BROWSER_PLAYER_WAIT_MS = 8000;

/**
 * Plays clips in this browser when Spotify's web player works here, and otherwise on the host's
 * Spotify app through Spotify Connect. Phones are where the web player most often fails to start.
 */
export function useSpotifyPlayer(enabled: boolean) {
  const playerRef = useRef<SpotifyPlayer | null>(null);
  const deviceIdRef = useRef<string | null>(null);
  const deviceWaitersRef = useRef<((deviceId: string | null) => void)[]>([]);
  // Set once the web player has failed or timed out, so later taps go straight to the Spotify app.
  const browserPlayerFailedRef = useRef(false);
  const premiumErrorRef = useRef<string | null>(null);
  // Each tap or pause gets a number; a slow start that is no longer the latest must not play.
  const requestRef = useRef(0);
  const snippetTimerRef = useRef<number | null>(null);
  const countdownRef = useRef<number | null>(null);
  const [error, setError] = useState<PlaybackError | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  const stopTimers = useCallback(() => {
    if (snippetTimerRef.current) window.clearTimeout(snippetTimerRef.current);
    if (countdownRef.current) window.clearInterval(countdownRef.current);
    snippetTimerRef.current = null;
    countdownRef.current = null;
  }, []);

  const settleDevice = useCallback((deviceId: string | null) => {
    deviceIdRef.current = deviceId;
    deviceWaitersRef.current.forEach((resolve) => resolve(deviceId));
    deviceWaitersRef.current = [];
  }, []);

  const pause = useCallback(async () => {
    requestRef.current += 1;
    stopTimers();
    setIsConnecting(false);
    setIsPlaying(false);
    setRemainingSeconds(0);
    const token = await getValidAccessToken();
    if (!token) return;
    try {
      await pausePlayback(token);
    } catch {
      // Pausing is best effort; the UI should keep moving even if Spotify is already idle.
    }
  }, [stopTimers]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    createSpotifyPlayer(getValidAccessToken, {
      onCreated: (player) => {
        if (cancelled) player.disconnect();
        else playerRef.current = player;
      },
      onReady: (deviceId) => {
        if (cancelled) return;
        browserPlayerFailedRef.current = false;
        settleDevice(deviceId);
      },
      onNotReady: () => {
        deviceIdRef.current = null;
      },
      onError: (message, kind) => {
        if (cancelled) return;
        console.warn(`Spotify web player: ${kind}`, message);
        if (kind === "autoplay") {
          setError({ kind: "iosBlocked", message: "Your phone paused the sound. Tap the record again." });
          return;
        }
        if (kind === "premium") premiumErrorRef.current = "Playing songs needs Spotify Premium on the host’s account.";
        browserPlayerFailedRef.current = true;
        settleDevice(null);
      }
    }).catch((err) => {
      if (cancelled) return;
      console.warn("Spotify web player could not start", err);
      browserPlayerFailedRef.current = true;
      settleDevice(null);
    });

    return () => {
      cancelled = true;
      requestRef.current += 1;
      stopTimers();
      settleDevice(null);
      playerRef.current?.disconnect();
      playerRef.current = null;
      browserPlayerFailedRef.current = false;
      premiumErrorRef.current = null;
    };
  }, [enabled, settleDevice, stopTimers]);

  const waitForBrowserPlayer = useCallback((): Promise<string | null> => {
    if (deviceIdRef.current) return Promise.resolve(deviceIdRef.current);
    if (browserPlayerFailedRef.current) return Promise.resolve(null);
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        browserPlayerFailedRef.current = true;
        resolve(null);
      }, BROWSER_PLAYER_WAIT_MS);
      deviceWaitersRef.current.push((deviceId) => {
        window.clearTimeout(timer);
        resolve(deviceId);
      });
    });
  }, []);

  const playSnippet = useCallback(
    async (
      /** Null means Spotify does not have the song; the caller deals with that. */
      findUri: (token: string) => Promise<string | null>,
      startMs: number,
      snippetSeconds: 15 | 30 | 45
    ) => {
      // iOS only unlocks audio inside the tap itself, so this has to come before anything is awaited.
      void playerRef.current?.activateElement?.()?.catch(() => {});

      if (!navigator.onLine) {
        setError({ kind: "offline", message: "You are offline. Spotify needs internet to play." });
        return false;
      }
      const request = ++requestRef.current;
      const isStale = () => request !== requestRef.current;
      setError(null);
      setIsConnecting(true);

      try {
        const token = await getValidAccessToken();
        if (isStale()) return false;
        if (!token) {
          setError({
            kind: "tokenExpired",
            message: "Spotify signed you out. End the game and connect Spotify again. Your players and songs stay."
          });
          return false;
        }

        const uri = await findUri(token);
        if (isStale() || !uri) return false;

        const browserDevice = await waitForBrowserPlayer();
        if (isStale()) return false;
        if (premiumErrorRef.current) {
          setError({ kind: "premiumRequired", message: premiumErrorRef.current });
          return false;
        }

        let started = false;
        if (browserDevice) {
          try {
            await startPlayback(token, browserDevice, uri, startMs);
            started = true;
          } catch {
            // A player that has only just connected can be unknown to Spotify until playback moves to it.
            try {
              await transferPlayback(token, browserDevice);
              if (isStale()) return false;
              await startPlayback(token, browserDevice, uri, startMs);
              started = true;
            } catch (err) {
              console.warn("Playing in the browser failed", err);
            }
          }
        }
        if (!started) {
          if (isStale()) return false;
          const device = pickDevice(await listDevices(token), browserDevice);
          if (isStale()) return false;
          if (!device) {
            setError({
              kind: "deviceNotReady",
              message:
                "This browser can’t play Spotify by itself. Open the Spotify app, play any song for a second, then come back and tap the record."
            });
            return false;
          }
          await startPlayback(token, device.id, uri, startMs);
        }

        if (isStale()) {
          // The turn moved on while Spotify was starting.
          await pausePlayback(token).catch(() => {});
          return false;
        }

        setIsPlaying(true);
        setRemainingSeconds(snippetSeconds);
        stopTimers();
        countdownRef.current = window.setInterval(() => {
          setRemainingSeconds((value) => Math.max(0, value - 1));
        }, 1000);
        snippetTimerRef.current = window.setTimeout(() => {
          void pause();
        }, snippetSeconds * 1000);
        return true;
      } catch (err) {
        if (isStale()) return false;
        console.warn("Playback failed", err);
        setIsPlaying(false);
        setError({
          kind: "playbackFailed",
          message:
            err instanceof Error && !(err instanceof TypeError) ? err.message : "Spotify could not play this song."
        });
        return false;
      } finally {
        if (!isStale()) setIsConnecting(false);
      }
    },
    [pause, stopTimers, waitForBrowserPlayer]
  );

  return {
    error,
    isConnecting,
    isPlaying,
    remainingSeconds,
    playSnippet,
    pause,
    clearError: () => setError(null)
  };
}
