"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Gate from "./Gate";

const YOUTUBE_ID = "dQw4w9WgXcQ";

/* eslint-disable @typescript-eslint/no-explicit-any */
declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

/**
 * The video starts by itself the moment the page loads — no click needed.
 *
 * Sound is the one thing a page can't force: every browser refuses to autoplay
 * WITH audio until the visitor has interacted with the page. So we try unmuted
 * first (some browsers allow it), fall back to muted autoplay so Rick is
 * dancing regardless, and turn the sound up to full on the first tap, click or
 * keypress anywhere.
 */
export default function Reveal({
  mp4Url,
  looks,
}: {
  mp4Url: string | null;
  looks: "sheets" | "docs" | null;
}) {
  const [soundOn, setSoundOn] = useState(false);
  // When a ?looks= skin is active, hold the video behind the fake page until
  // the visitor submits the password prompt.
  const [gated, setGated] = useState(!!looks);
  const videoRef = useRef<HTMLVideoElement>(null);
  const ytMountRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<any>(null);

  // MP4 mode.
  useEffect(() => {
    const v = videoRef.current;
    if (!mp4Url || !v) return;
    // Behind a gate: don't play yet — preload="auto" buffers the opening while
    // the visitor reads the fake page, so the unlock starts instantly AND from
    // the very beginning (no muted playback eating the intro).
    v.load();
    if (gated) {
      v.muted = true; // silent while it buffers behind the fake page
      return;
    }
    // No gate: try unmuted autoplay, fall back to muted autoplay.
    v.muted = false;
    v.volume = 1;
    v.play().then(
      () => setSoundOn(true),
      () => {
        v.muted = true;
        v.play().catch(() => {});
      },
    );
  }, [mp4Url, gated]);

  // YouTube mode: same idea through the iframe player.
  useEffect(() => {
    if (mp4Url) return;
    let cancelled = false;
    let fallbackTimer: ReturnType<typeof setTimeout> | undefined;

    const create = () => {
      if (cancelled || !ytMountRef.current || ytPlayerRef.current) return;
      ytPlayerRef.current = new window.YT.Player(ytMountRef.current, {
        videoId: YOUTUBE_ID,
        width: "100%",
        height: "100%",
        playerVars: {
          autoplay: 1,
          mute: 1, // muted autoplay is always allowed
          playsinline: 1,
          controls: 0,
          rel: 0,
          loop: 1,
          playlist: YOUTUBE_ID, // required for loop
        },
        events: {
          onReady: (e: any) => {
            const p = e.target;
            // Try for sound straight away…
            p.unMute();
            p.setVolume(100);
            p.playVideo();
            // …and if the browser stalled it for that, go back to silent.
            fallbackTimer = setTimeout(() => {
              if (cancelled) return;
              if (p.getPlayerState() === window.YT.PlayerState.PLAYING && !p.isMuted()) {
                setSoundOn(true);
              } else {
                p.mute();
                p.playVideo();
              }
            }, 1500);
          },
        },
      });
    };

    if (window.YT?.Player) {
      create();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        create();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const s = document.createElement("script");
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }
    return () => {
      cancelled = true;
      clearTimeout(fallbackTimer);
    };
  }, [mp4Url]);

  // First interaction of any kind: full volume.
  const onGesture = useCallback(() => {
    if (mp4Url) {
      const v = videoRef.current;
      if (!v) return;
      v.muted = false;
      v.volume = 1;
      v.play().catch(() => {});
    } else {
      const p = ytPlayerRef.current;
      if (!p?.playVideo) return;
      p.unMute();
      p.setVolume(100);
      p.playVideo();
    }
    setSoundOn(true);
  }, [mp4Url]);

  useEffect(() => {
    if (soundOn || gated) return;
    const events = ["pointerdown", "keydown", "touchend"] as const;
    events.forEach((e) => window.addEventListener(e, onGesture));
    return () => events.forEach((e) => window.removeEventListener(e, onGesture));
  }, [soundOn, gated, onGesture]);

  // Unlock from the fake Google skin: the typed value is ignored by Gate; this
  // drops the curtain and plays from the start with sound. Because the click is
  // a user gesture and the opening is already buffered, there's no delay.
  const handleUnlock = useCallback(() => {
    const v = videoRef.current;
    if (v) {
      try {
        v.currentTime = 0; // start at the intro
      } catch {
        /* not seekable yet — plays from 0 anyway since it never started */
      }
    }
    const p = ytPlayerRef.current;
    if (p?.seekTo) p.seekTo(0, true);
    onGesture();
    setGated(false);
  }, [onGesture]);

  return (
    <main className="fixed inset-0 bg-black overflow-hidden">
      {mp4Url ? (
        <video
          ref={videoRef}
          src={mp4Url}
          loop
          playsInline
          preload="auto"
          // muted is controlled imperatively (see effects); a static `muted`
          // attribute can get re-applied on re-render and silence the reveal.
          className="absolute inset-0 w-full h-full object-contain"
        />
      ) : (
        <div className="absolute inset-0">
          <div ref={ytMountRef} className="w-full h-full" />
        </div>
      )}

      {gated && looks && <Gate looks={looks} onUnlock={handleUnlock} />}

      {/* Invisible layer so the first tap lands on our page, not inside the
          YouTube frame, plus a nudge to make that tap happen. */}
      {!soundOn && !gated && (
        <div className="absolute inset-0 z-10 flex items-end justify-center pb-10 cursor-pointer select-none">
          <div className="px-6 py-3 rounded-full bg-white text-black font-bold text-lg shadow-lg animate-pulse">
            🔊 Tap for sound
          </div>
        </div>
      )}
    </main>
  );
}
