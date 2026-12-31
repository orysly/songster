import { useEffect, useRef } from "react";
import { Disc } from "../components/shared/Disc";

type Props = {
  onComplete: () => void;
};

function playHeartbeat(audioCtx: AudioContext) {
  const oscillator = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  oscillator.type = "sine";
  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  const now = audioCtx.currentTime;

  // Pitch drop
  oscillator.frequency.setValueAtTime(60, now);
  oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.1);

  // Volume envelope for the first "lub"
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(1, now + 0.05);
  gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2);

  // The second "dub"
  oscillator.frequency.setValueAtTime(60, now + 0.25);
  oscillator.frequency.exponentialRampToValueAtTime(40, now + 0.35);

  gainNode.gain.setValueAtTime(0, now + 0.25);
  gainNode.gain.linearRampToValueAtTime(1, now + 0.3);
  gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);

  oscillator.start(now);
  oscillator.stop(now + 0.6);
}

export function TensionScreen({ onComplete }: Props) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  // The parent passes a new callback on every render; that must not restart the drumroll.
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtxRef.current = new AudioContextClass();
    }

    let intervalId: number;

    const tick = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === "running") {
        playHeartbeat(audioCtxRef.current);
      }
    };

    // Play immediately, then once more at 700ms (shorter duration)
    tick();
    intervalId = window.setInterval(tick, 700);

    const timerId = setTimeout(() => {
      clearInterval(intervalId);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
      onCompleteRef.current();
    }, 1500);

    return () => {
      clearInterval(intervalId);
      clearTimeout(timerId);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  return (
    <main className="fixed inset-0 grid place-content-center justify-items-center gap-8 bg-[#6c9bff] text-night">
      <Disc mood="nervous" className="w-56" />
      <h1 role="status" className="text-4xl">
        And the year is…
      </h1>
    </main>
  );
}
