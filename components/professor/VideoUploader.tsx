// ============================================================
// components/VideoUploader.tsx
//
// CHANGES from previous version:
//   - Added "processing" stage — shown after bytes sent, before Cloudinary responds
//   - uploadViaCloudinary: added onUploaded callback param
//   - xhr.upload.onload fires onUploaded() → triggers "processing" stage
//   - Progress bar stays visible during "processing" stage
//   - statusLabel + subLabel updated for "processing" stage
//   - All other logic unchanged
// ============================================================

import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { MotiView, AnimatePresence } from "moti";
import * as Haptics from "expo-haptics";
import {
  FileVideo,
  CheckCircle2,
  Upload,
  X,
  AlertCircle,
} from "lucide-react-native";
import api from "../../apis/client";

// ── design tokens ──────────────────────────────────────────
const C = {
  card: "#FFFFFF",
  cardBorder: "#E8EAF0",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  red: "#EF4444",
  redFaint: "#FEF2F2",
  redBorder: "#FECACA",
  blue: "#3B82F6",
  blueFaint: "#EFF6FF",
  blueBorder: "#BFDBFE",
  muted: "#94A3B8",
  textPrimary: "#0F172A",
};

// ── types ──────────────────────────────────────────────────
type UploadStage =
  | "idle" // nothing selected
  | "selected" // file picked, starting upload
  | "uploading" // bytes being sent to Cloudinary
  | "processing" // all bytes sent, waiting for Cloudinary to respond
  | "done" // upload complete
  | "error"; // something failed

interface PresignResponse {
  uploadUrl: string;
  method: "PUT" | "POST";
  headers?: Record<string, string>;
  fields?: Record<string, string>;
  cdnUrl: string;
  assetId: string;
}

interface VideoUploaderProps {
  onUploadComplete: (cdnUrl: string) => void;
  onError?: (message: string) => void;
  disabled?: boolean;
}

// ── constants ──────────────────────────────────────────────
const MAX_SIZE_BYTES = 600 * 1024 * 1024; // 600 MB
const MAX_SIZE_LABEL = "600 MB";

// ── helpers ────────────────────────────────────────────────
const formatBytes = (bytes: number): string => {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const getMimeType = (uri: string): string => {
  const ext = uri.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    mp4: "video/mp4",
    mov: "video/quicktime",
    mkv: "video/x-matroska",
    webm: "video/webm",
  };
  return map[ext ?? ""] ?? "video/mp4";
};

// ── upload strategies ──────────────────────────────────────

/**
 * Bunny: PUT binary with AccessKey + Content-Type headers.
 * XHR gives us progress events.
 *
 * NOTE: fetch→blob loads file into JS memory.
 * Fine for now; replace with react-native-background-upload
 * when you need background upload support.
 */
const uploadViaBunny = (
  uploadUrl: string,
  headers: Record<string, string>,
  fileBlob: Blob,
  onProgress: (pct: number) => void,
): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(
            new Error(`Bunny upload failed: ${xhr.status} ${xhr.statusText}`),
          );
    };

    xhr.onerror = () => reject(new Error("Network error during Bunny upload"));
    xhr.ontimeout = () => reject(new Error("Bunny upload timed out"));

    xhr.open("PUT", uploadUrl);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.timeout = 30 * 60 * 1000; // 30 min
    xhr.send(fileBlob);
  });

/**
 * Cloudinary: POST with multipart FormData.
 * Fields from presign (api_key, timestamp, signature, folder) + file URI.
 * Returns { publicId, secureUrl } from Cloudinary's response body.
 *
 * onUploaded fires when all bytes are sent (xhr.upload.onload) —
 * BEFORE Cloudinary finishes processing. Use this to switch UI to
 * "processing" stage so the user isn't staring at a frozen 100%.
 */
const uploadViaCloudinary = (
  uploadUrl: string,
  fields: Record<string, string>,
  fileUri: string,
  mimeType: string,
  onProgress: (pct: number) => void,
  onUploaded: () => void,
): Promise<{ publicId: string; secureUrl: string }> =>
  new Promise((resolve, reject) => {
    const form = new FormData();

    // Presigned fields first (api_key, timestamp, signature, folder)
    Object.entries(fields).forEach(([k, v]) => form.append(k, v));

    // File last — React Native FormData handles local URIs natively
    form.append("file", {
      uri: fileUri,
      type: mimeType,
      name: fileUri.split("/").pop() ?? "video.mp4",
    } as any);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        // Clamp to 100 — Cloudinary multipart can make loaded > total
        onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)));
      }
    };

    // Fires when ALL bytes have left the device — before Cloudinary responds.
    // This is the gap where UI was frozen at 100%. Now we switch to "processing".
    xhr.upload.onload = () => {
      onUploaded();
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const json = JSON.parse(xhr.responseText);
          resolve({ publicId: json.public_id, secureUrl: json.secure_url });
        } catch {
          reject(new Error("Cloudinary response parse failed"));
        }
      } else {
        reject(
          new Error(
            `Cloudinary upload failed: ${xhr.status} ${xhr.responseText}`,
          ),
        );
      }
    };

    xhr.onerror = () =>
      reject(new Error("Network error during Cloudinary upload"));
    xhr.ontimeout = () => reject(new Error("Cloudinary upload timed out"));

    xhr.open("POST", uploadUrl);
    xhr.timeout = 30 * 60 * 1000; // 30 min
    xhr.send(form);
  });

// ── component ──────────────────────────────────────────────
export function VideoUploader({
  onUploadComplete,
  onError,
  disabled,
}: VideoUploaderProps) {
  const [stage, setStage] = useState<UploadStage>("idle");
  const [fileSize, setFileSize] = useState<number>(0);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string>("");

  // ── reset ────────────────────────────────────────────────
  const reset = useCallback(() => {
    setStage("idle");
    setFileSize(0);
    setUploadProgress(0);
    setErrorMsg("");
  }, []);

  // ── error helper ─────────────────────────────────────────
  const handleError = useCallback(
    (message: string) => {
      setStage("error");
      setErrorMsg(message);
      onError?.(message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
    [onError],
  );

  // ── pick video ───────────────────────────────────────────
  const handlePick = useCallback(async () => {
    if (disabled || stage === "uploading" || stage === "processing") return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permission Required",
        "Allow access to your photo library to select a video.",
      );
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["videos"],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets?.[0]) return;

    const asset = result.assets[0];

    // Validate size before doing anything
    if (asset.fileSize && asset.fileSize > MAX_SIZE_BYTES) {
      Alert.alert(
        "File Too Large",
        `Video is ${formatBytes(asset.fileSize)}. Maximum is ${MAX_SIZE_LABEL}. Please trim it first.`,
      );
      return;
    }

    const name = asset.fileName ?? asset.uri.split("/").pop() ?? "video.mp4";
    const sizeBytes = asset.fileSize ?? 0;

    setFileSize(sizeBytes);
    setStage("selected");
    Haptics.selectionAsync();

    // Start upload immediately — no compression
    await startUpload(asset.uri, name, sizeBytes);
  }, [disabled, stage]);

  // ── upload ───────────────────────────────────────────────
  const startUpload = useCallback(
    async (uri: string, name: string, sizeBytes: number) => {
      try {
        setStage("uploading");
        setUploadProgress(0);

        const mimeType = getMimeType(name);

        // Step 1: Get presigned credentials from your backend
        const { data: presignData } = await api.post<{
          success: boolean;
          data: PresignResponse;
        }>("/professor/upload/presign", {
          fileName: name,
          mimeType,
          fileSizeBytes: sizeBytes,
        });

        const { uploadUrl, headers = {}, fields } = presignData.data;

        let finalCdnUrl: string;

        if (fields && Object.keys(fields).length > 0) {
          // ── Cloudinary path ──────────────────────────────
          // POST FormData → Cloudinary returns real secure_url in response body.
          // onUploaded callback switches stage to "processing" the moment all
          // bytes are sent — eliminating the frozen-at-100% hang.
          const cloudinaryResult = await uploadViaCloudinary(
            uploadUrl,
            fields,
            uri,
            mimeType,
            setUploadProgress,
            () => setStage("processing"),
          );

          finalCdnUrl = cloudinaryResult.secureUrl;

          // Fire-and-forget — intentionally not awaited.
          // Persisting to backend is non-fatal and must never gate the UI.
          api
            .post("/professor/upload/complete", {
              assetId: cloudinaryResult.publicId,
              secureUrl: cloudinaryResult.secureUrl,
            })
            .catch((err) => {
              console.warn(
                "[VideoUploader] upload/complete failed:",
                err?.message,
              );
            });
        } else {
          // ── Bunny path ───────────────────────────────────
          // PUT binary with AccessKey + Content-Type headers
          const fileResponse = await fetch(uri);
          const fileBlob = await fileResponse.blob();

          await uploadViaBunny(uploadUrl, headers, fileBlob, setUploadProgress);

          // For Bunny, cdnUrl is correct from presign response
          finalCdnUrl = presignData.data.cdnUrl;
        }

        // Done
        setStage("done");
        setUploadProgress(100);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        onUploadComplete(finalCdnUrl);
      } catch (err: any) {
        handleError(
          err?.response?.data?.message ??
            err?.message ??
            "Upload failed. Please try again.",
        );
      }
    },
    [onUploadComplete, handleError],
  );

  // ── derived labels ────────────────────────────────────────
  const statusLabel = () => {
    switch (stage) {
      case "idle":
        return "Select Video";
      case "selected":
        return "Starting...";
      case "uploading":
        return `Uploading... ${uploadProgress}%`;
      case "processing":
        return "Processing...";
      case "done":
        return "Upload Complete ✓";
      case "error":
        return "Upload Failed";
    }
  };

  const subLabel = () => {
    switch (stage) {
      case "idle":
        return `MP4, MOV, MKV · Max ${MAX_SIZE_LABEL}`;
      case "selected":
        return "Preparing upload...";
      case "uploading":
        return `${formatBytes(fileSize)} · Uploading to cloud`;
      case "processing":
        return "Finalizing your video...";
      case "done":
        return `${formatBytes(fileSize)} · Tap to replace`;
      case "error":
        return errorMsg;
    }
  };

  const borderColor = () => {
    switch (stage) {
      case "done":
        return C.greenBorder;
      case "error":
        return C.redBorder;
      case "uploading":
      case "processing":
        return C.blueBorder;
      default:
        return C.cardBorder;
    }
  };

  const bgColor = () => {
    switch (stage) {
      case "done":
        return C.greenFaint;
      case "error":
        return C.redFaint;
      case "uploading":
      case "processing":
        return C.blueFaint;
      default:
        return C.card;
    }
  };

  const textColor = () => {
    switch (stage) {
      case "done":
        return "#22C55E";
      case "error":
        return "#EF4444";
      case "uploading":
      case "processing":
        return "#3B82F6";
      default:
        return C.textPrimary;
    }
  };

  const iconBg = () => {
    switch (stage) {
      case "done":
        return "#DCFCE7";
      case "error":
        return "#FEE2E2";
      case "uploading":
      case "processing":
        return "#DBEAFE";
      default:
        return C.greenFaint;
    }
  };

  // ── render ────────────────────────────────────────────────
  return (
    <View style={{ gap: 8 }}>
      {/* Main tap target */}
      <Pressable
        onPress={stage === "done" ? reset : handlePick}
        disabled={disabled || stage === "uploading" || stage === "processing"}
      >
        <MotiView
          animate={{ borderColor: borderColor(), backgroundColor: bgColor() }}
          transition={{ type: "spring", damping: 20, stiffness: 200 }}
          style={{
            borderRadius: 16,
            borderWidth: 1.5,
            borderStyle:
              stage === "idle" || stage === "selected" ? "dashed" : "solid",
            padding: 20,
            alignItems: "center",
            gap: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.05,
            shadowRadius: 6,
            elevation: 1,
          }}
        >
          {/* Icon */}
          <MotiView
            animate={{ scale: stage === "done" ? 1.1 : 1 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: iconBg(),
            }}
          >
            {stage === "done" ? (
              <MotiView
                from={{ scale: 0, rotate: "-30deg" }}
                animate={{ scale: 1, rotate: "0deg" }}
                transition={{ type: "spring", damping: 12, stiffness: 200 }}
              >
                <CheckCircle2 size={26} color={C.green} strokeWidth={2} />
              </MotiView>
            ) : stage === "error" ? (
              <AlertCircle size={26} color={C.red} strokeWidth={2} />
            ) : stage === "uploading" || stage === "processing" ? (
              <Upload size={26} color={C.blue} strokeWidth={2} />
            ) : (
              <FileVideo size={26} color={C.green} strokeWidth={2} />
            )}
          </MotiView>

          {/* Text */}
          <View style={{ alignItems: "center", gap: 3 }}>
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: textColor(),
              }}
            >
              {statusLabel()}
            </Text>
            <Text
              style={{
                fontSize: 12,
                fontWeight: "500",
                color: C.muted,
                textAlign: "center",
              }}
            >
              {subLabel()}
            </Text>
          </View>
        </MotiView>
      </Pressable>

      {/* Progress bar — visible during upload AND processing */}
      <AnimatePresence>
        {(stage === "uploading" || stage === "processing") && (
          <MotiView
            from={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <View
              style={{
                height: 4,
                borderRadius: 4,
                backgroundColor: "#E2E8F0",
                overflow: "hidden",
              }}
            >
              <MotiView
                animate={{ width: `${uploadProgress}%` }}
                transition={{ type: "spring", damping: 20, stiffness: 100 }}
                style={{
                  height: 4,
                  backgroundColor: C.blue,
                  borderRadius: 4,
                }}
              />
            </View>
          </MotiView>
        )}
      </AnimatePresence>

      {/* Error retry */}
      <AnimatePresence>
        {stage === "error" && (
          <MotiView
            from={{ opacity: 0, translateY: 4 }}
            animate={{ opacity: 1, translateY: 0 }}
            exit={{ opacity: 0, translateY: 4 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <Pressable onPress={reset}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: C.redBorder,
                  backgroundColor: C.redFaint,
                  paddingVertical: 10,
                }}
              >
                <X size={14} color={C.red} strokeWidth={2.5} />
                <Text style={{ fontSize: 13, fontWeight: "700", color: C.red }}>
                  Tap to try again
                </Text>
              </View>
            </Pressable>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}
