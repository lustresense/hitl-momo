/**
 * t_466ea100 — process-wide webcam stream hand-off.
 *
 * The persistent `GlobalCamera` owns the single `getUserMedia` call for the app.
 * Other camera consumers that need the SAME lens (the
 * `HandDrawingDriver` that powers finger tracking on the drawing canvas)
 * subscribe here and bind the existing `MediaStream` instead of asking the OS
 * for a second camera — "zero double camera".
 *
 * Deliberately framework-free (no React context): it must be readable from
 * input drivers that never render.
 */

export type SharedStreamListener = (stream: MediaStream | null) => void;

let current: MediaStream | null = null;
const listeners = new Set<SharedStreamListener>();
let detachTrackEndedListeners: (() => void) | null = null;

/** Checks whether a MediaStream still has at least one live video track. */
export function isMediaStreamLive(stream: MediaStream | null): boolean {
  if (!stream) return false;
  if ("active" in stream && stream.active === false) return false;
  const tracks = typeof stream.getVideoTracks === "function" ? stream.getVideoTracks() : [];
  if (tracks.length === 0) return false;
  return tracks.some((t) => !t.readyState || t.readyState === "live");
}

function detachEndedWatch(): void {
  detachTrackEndedListeners?.();
  detachTrackEndedListeners = null;
}

function attachEndedWatch(stream: MediaStream | null): void {
  detachEndedWatch();
  if (!stream || typeof stream.getVideoTracks !== "function") return;
  const tracks = stream.getVideoTracks();
  const cleanups: Array<() => void> = [];
  const onEnded = () => {
    if (current === stream && !isMediaStreamLive(stream)) {
      setSharedStream(null);
    }
  };
  for (const track of tracks) {
    if (typeof track.addEventListener === "function") {
      track.addEventListener("ended", onEnded);
      cleanups.push(() => {
        if (typeof track.removeEventListener === "function") {
          track.removeEventListener("ended", onEnded);
        }
      });
    }
  }
  if (cleanups.length > 0) {
    detachTrackEndedListeners = () => {
      for (const fn of cleanups) fn();
    };
  }
}

/** Live webcam owned by GlobalCamera, or null when off / all video tracks ended. */
export function getSharedStream(): MediaStream | null {
  if (current && !isMediaStreamLive(current)) {
    setSharedStream(null);
  }
  return current;
}

/** Publish/retire the app-wide webcam stream. Passing an equal stream is a no-op. */
export function setSharedStream(stream: MediaStream | null): void {
  const next = stream && isMediaStreamLive(stream) ? stream : null;
  if (current === next) return;
  detachEndedWatch();
  current = next;
  attachEndedWatch(current);
  for (const listener of [...listeners]) listener(current);
}

/** Observe stream changes; fires immediately with the current value. */
export function subscribeSharedStream(listener: SharedStreamListener): () => void {
  listeners.add(listener);
  listener(getSharedStream());
  return () => {
    listeners.delete(listener);
  };
}

/** TEST ONLY: wipe state between unit tests. */
export function resetSharedStreamForTest(): void {
  detachEndedWatch();
  current = null;
  listeners.clear();
}
