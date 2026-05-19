/**
 * components/VideoPlayer.tsx
 *
 * Shared video player — used by:
 *   lecture/[lectureId].tsx       → remote HTTPS URL  (online)
 *   downloads/[downloadId].tsx    → local file:// URI (offline)
 *
 * Package: expo-video ~3.0.16  (SDK 54)
 * API:     useVideoPlayer + VideoView + useEvent (from "expo")
 *
 * TypeScript fixes vs previous version:
 *   - useEvent("timeUpdate") initial value → null (not a partial payload).
 *     TimeUpdateEventPayload requires currentLiveTimestamp +
 *     currentOffsetFromLive — passing a partial object was a TS error.
 *   - player.duration is a direct readonly property on VideoPlayer — no cast.
 *   - player.replace() accepts VideoSource (string | number | null | {...})
 *     so a plain string is valid.
 *   - useEvent is imported from "expo", not "expo-video".
 */

import React, { useEffect, useRef } from "react";
import { View, Dimensions, Platform, Text } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import type { TimeUpdateEventPayload } from "expo-video";
import { useEvent } from "expo";
import * as ScreenCapture from "expo-screen-capture";
import { Play } from "lucide-react-native";

import { saveVideoProgress, getVideoProgress } from "@/utils/storage";

const { width: SCREEN_W } = Dimensions.get("window");
export const VIDEO_HEIGHT = Math.round((SCREEN_W * 9) / 16);

// ─────────────────────────────────────────────────────────────────────────────
// Props
// ─────────────────────────────────────────────────────────────────────────────
interface VideoPlayerProps {
  /** Remote HTTPS URL  OR  local file:// URI from expo-file-system */
  source: string;
  /** MMKV key for persisting watch position — usually lectureId */
  progressKey: string;
  /** Fired once when playback reaches ≥ 90% of duration */
  onComplete?: () => void;
  /** Fired on every 1-second tick with position in seconds */
  onProgress?: (positionSeconds: number) => void;
}

// ─────────────────────────────────────────────────────────────────────────────
// VideoPlayer
// ─────────────────────────────────────────────────────────────────────────────
export function VideoPlayer({
  source,
  progressKey,
  onComplete,
  onProgress,
}: VideoPlayerProps) {
  const completedRef = useRef(false);
  const lastSavedSecRef = useRef(-1);
  const prevSourceRef = useRef(source);

  // ── Screen capture prevention ─────────────────────────────────────────────
  useEffect(() => {
    let sub: ScreenCapture.Subscription | null = null;
    (async () => {
      try {
        await ScreenCapture.preventScreenCaptureAsync();
        // addScreenshotListener fires on iOS; Android screenshots can't be
        // blocked at the OS level for non-DRM content (this is a no-op there).
        sub = ScreenCapture.addScreenshotListener(() => {
          // Could log to backend here
        });
      } catch {
        // Not fatal — some emulators don't support this
      }
    })();
    return () => {
      ScreenCapture.allowScreenCaptureAsync().catch(() => {});
      sub?.remove();
    };
  }, []);

  // ── Player setup ──────────────────────────────────────────────────────────
  const player = useVideoPlayer(source || null, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 1; // fire timeUpdate every 1 second

    // Restore saved position — deferred because the player needs time to
    // buffer before seeking is meaningful
    const saved = getVideoProgress(progressKey);
    if (saved > 5) {
      setTimeout(() => {
        try {
          p.currentTime = saved;
        } catch {
          /* race — ignore */
        }
      }, 500);
    }
  });

  // ── Time updates ──────────────────────────────────────────────────────────
  // FIX: The third argument to useEvent must satisfy
  //   TInitialValue extends Parameters<TEventListener>[0] | null
  // TimeUpdateEventPayload = {
  //   currentTime: number;
  //   currentLiveTimestamp: number | null;  ← REQUIRED
  //   currentOffsetFromLive: number | null; ← REQUIRED
  //   bufferedPosition: number;
  // }
  // Passing a partial object { currentTime, bufferedPosition } was a type
  // error. The correct fix is to pass null and guard against null in the
  // effect body.
  const timePayload = useEvent(player, "timeUpdate", null);

  useEffect(() => {
    // timePayload is TimeUpdateEventPayload | null
    if (!timePayload) return;
    const pos = timePayload.currentTime;
    if (pos < 1) return;

    // Throttle MMKV writes to once per whole second
    const wholeSec = Math.floor(pos);
    if (wholeSec !== lastSavedSecRef.current) {
      lastSavedSecRef.current = wholeSec;
      saveVideoProgress(progressKey, pos);
      onProgress?.(pos);
    }

    // Auto-complete at ≥ 90%
    // player.duration is a direct readonly number property — no cast needed
    if (!completedRef.current) {
      const dur = player.duration;
      if (dur > 0 && pos >= dur * 0.9) {
        completedRef.current = true;
        onComplete?.();
      }
    }
  }, [timePayload]);

  // ── Source change ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!source || source === prevSourceRef.current) return;
    prevSourceRef.current = source;
    completedRef.current = false;
    lastSavedSecRef.current = -1;

    try {
      // replace() accepts VideoSource = string | number | null | {...}
      // A plain string URL or file:// URI is valid here
      player.replace(source);
      const saved = getVideoProgress(progressKey);
      if (saved > 5) {
        setTimeout(() => {
          try {
            player.currentTime = saved;
          } catch {
            /* ignore */
          }
        }, 500);
      }
    } catch {
      /* player not ready — ignore */
    }
  }, [source]);

  // ── Cleanup — save position on unmount ───────────────────────────────────
  useEffect(() => {
    return () => {
      try {
        const pos = player.currentTime;
        if (pos > 1) saveVideoProgress(progressKey, pos);
      } catch {
        /* ignore */
      }
    };
  }, []);

  // ── No source ─────────────────────────────────────────────────────────────
  if (!source) {
    return (
      <View
        style={{
          width: SCREEN_W,
          height: VIDEO_HEIGHT,
          backgroundColor: "#111827",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Play size={40} color="#374151" />
        <Text
          style={{
            color: "#6B7280",
            fontSize: 13,
            marginTop: 10,
            fontWeight: "500",
          }}
        >
          No video available
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{
        width: SCREEN_W,
        height: VIDEO_HEIGHT,
        backgroundColor: "#000",
      }}
    >
      <VideoView
        player={player}
        style={{ width: "100%", height: "100%" }}
        contentFit="contain"
        nativeControls
        allowsFullscreen
        // allowsPictureInPicture is iOS-only — passing false on Android is
        // harmless but we guard it to be explicit
        allowsPictureInPicture={Platform.OS === "ios"}
      />
    </View>
  );
}
