// ============================================================
// components/VideoUploader.tsx
//
// Self-contained video upload component.
//
// Flow:
//   1. Professor taps → picks video from gallery (expo-image-picker)
//   2. Compress with react-native-compressor (target ~30% of original)
//   3. POST /professor/upload/presign → { uploadUrl, method, headers, fields, cdnUrl }
//   4a. Bunny  → PUT  <uploadUrl> with binary + AccessKey header (XHR for progress)
//   4b. Cloudinary → POST <uploadUrl> with FormData (api_key, signature, file…)
//   5. onUploadComplete(cdnUrl) called — parent saves this URL
//
// BUG FIX: Previously only handled Bunny (PUT + headers).
//          Now detects presign.fields → uses FormData for Cloudinary POST.
// ============================================================

import React, { useState, useCallback } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { Video as Compressor } from "react-native-compressor";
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
  bg: "#F7F8FC",
  card: "#FFFFFF",
  cardBorder: "#E8EAF0",
  green: "#22C55E",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  muted: "#94A3B8",
  mutedLight: "#E2E8F0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  red: "#EF4444",
  redFaint: "#FEF2F2",
  redBorder: "#FECACA",
  amber: "#F59E0B",
  amberFaint: "#FFFBEB",
  amberBorder: "#FDE68A",
  blue: "#3B82F6",
  blueFaint: "#EFF6FF",
  blueBorder: "#BFDBFE",
};

// ── types ──────────────────────────────────────────────────
type UploadStage =
  | "idle" // nothing selected
  | "selected" // file picked, not yet started
  | "compressing" // react-native-compressor running
  | "uploading" // PUT/POST to cloud in progress
  | "done" // upload complete, cdnUrl ready
  | "error"; // something failed

interface PresignResponse {
  uploadUrl: string;
  method: "PUT" | "POST";
  headers?: Record<string, string>; // Bunny: required. Cloudinary: empty {}
  fields?: Record<string, string>; // Cloudinary only: api_key, signature, etc.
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
 * Bunny upload: PUT binary with AccessKey + Content-Type headers.
 * Uses XHR so we get upload progress events.
 */
const uploadViaBunny = (
  uploadUrl: string,
  headers: Record<string, string>,
  fileBlob: Blob,
  onProgress: (pct: number) => void,
): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(
          new Error(`Bunny upload failed: ${xhr.status} ${xhr.statusText}`),
        );
      }
    };

    xhr.onerror = () => reject(new Error("Network error during Bunny upload"));
    xhr.ontimeout = () => reject(new Error("Bunny upload timed out"));

    xhr.open("PUT", uploadUrl);

    Object.entries(headers).forEach(([key, value]) => {
      xhr.setRequestHeader(key, value);
    });

    xhr.timeout = 30 * 60 * 1000; // 30 min
    xhr.send(fileBlob);
  });

/**
 * Cloudinary upload: POST with multipart FormData.
 * Cloudinary requires api_key, timestamp, signature, folder + file
 * all sent as form fields — NOT as binary body or request headers.
 *
 * NOTE: XHR is used here too so we get progress events.
 */
const uploadViaCloudinary = (
  uploadUrl: string,
  fields: Record<string, string>,
  fileBlob: Blob,
  fileName: string,
  mimeType: string,
  onProgress: (pct: number) => void,
): Promise<{ publicId: string; secureUrl: string }> =>
  new Promise((resolve, reject) => {
    const form = new FormData();

    // Append all presigned fields first (api_key, timestamp, signature, folder…)
    Object.entries(fields).forEach(([key, value]) => {
      form.append(key, value);
    });

    // Append the actual file last
    form.append("file", {
      uri: fileName, // local URI — React Native FormData handles this
      type: mimeType,
      name: fileName.split("/").pop() ?? "video.mp4",
    } as any);

    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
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
    xhr.timeout = 30 * 60 * 1000;
    xhr.send(form);
  });

// ── component ──────────────────────────────────────────────
export function VideoUploader({
  onUploadComplete,
  onError,
  disabled,
}: VideoUploaderProps) {
  const [stage, setStage] = useState<UploadStage>("idle");
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [fileName, setFileName] = useState<string>("");
  const [cdnUrl, setCdnUrl] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  const reset = useCallback(() => {
    setStage("idle");
    setOriginalSize(0);
    setCompressedSize(0);
    setUploadProgress(0);
    setFileName("");
    setCdnUrl("");
    setErrorMsg("");
  }, []);

  const handleError = useCallback(
    (message: string) => {
      setStage("error");
      setErrorMsg(message);
      onError?.(message);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    },
    [onError],
  );

  const handlePick = useCallback(async () => {
    if (disabled || stage === "compressing" || stage === "uploading") return;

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

    if (asset.fileSize && asset.fileSize > MAX_SIZE_BYTES) {
      Alert.alert(
        "File Too Large",
        `Video is ${formatBytes(asset.fileSize)}. Maximum allowed is ${MAX_SIZE_LABEL} before compression. Please trim the video first.`,
      );
      return;
    }

    const name = asset.fileName ?? asset.uri.split("/").pop() ?? "video.mp4";
    setFileName(name);
    setOriginalSize(asset.fileSize ?? 0);
    setStage("selected");

    Haptics.selectionAsync();
    await startUpload(asset.uri, name, asset.fileSize ?? 0);
  }, [disabled, stage]);

  const startUpload = useCallback(
    async (uri: string, name: string, sizeBytes: number) => {
      try {
        // ── Step 1: Compress ──────────────────────────────
        setStage("compressing");

        let compressedUri = uri;
        let finalSize = sizeBytes;

        try {
          compressedUri = await Compressor.compress(uri, {
            compressionMethod: "auto",
            minimumFileSizeForCompress: 5,
          });

          const { getInfoAsync } = await import("expo-file-system/legacy");
          const info = await getInfoAsync(compressedUri);
          finalSize =
            info.exists && "size" in info
              ? (info.size ?? sizeBytes)
              : sizeBytes;
          setCompressedSize(finalSize);
        } catch (compressionErr) {
          console.warn(
            "[VideoUploader] Compression failed, using original:",
            compressionErr,
          );
          compressedUri = uri;
          finalSize = sizeBytes;
          setCompressedSize(sizeBytes);
        }

        // ── Step 2: Get presigned credentials ─────────────
        setStage("uploading");
        setUploadProgress(0);

        const mimeType = getMimeType(name);

        const { data: presignData } = await api.post<{
          success: boolean;
          data: PresignResponse;
        }>("/professor/upload/presign", {
          fileName: name,
          mimeType,
          fileSizeBytes: finalSize,
        });

        const {
          uploadUrl,
          method,
          headers = {},
          fields,
          cdnUrl: rawCdnUrl,
        } = presignData.data;

        // ── Step 3: Upload directly to cloud ──────────────
        //
        // TWO STRATEGIES based on what the backend returned:
        //
        //   fields present  → Cloudinary (POST + FormData)
        //   fields absent   → Bunny      (PUT  + binary + headers)
        //
        let finalCdnUrl = rawCdnUrl;

        if (fields && Object.keys(fields).length > 0) {
          // ── Cloudinary path ────────────────────────────
          // FormData upload; Cloudinary returns the real secure_url
          // in the response body which we use as the cdnUrl.
          const cloudinaryResult = await uploadViaCloudinary(
            uploadUrl,
            fields,
            new Blob([]), // fileBlob unused — we pass the URI directly via FormData
            compressedUri, // local URI passed as "file" field
            mimeType,
            setUploadProgress,
          );
          // Override cdnUrl with Cloudinary's actual secure delivery URL
          finalCdnUrl = cloudinaryResult.secureUrl;
        } else {
          // ── Bunny path ─────────────────────────────────
          // Binary PUT with AccessKey + Content-Type headers.
          const fileResponse = await fetch(compressedUri);
          const fileBlob = await fileResponse.blob();

          await uploadViaBunny(uploadUrl, headers, fileBlob, setUploadProgress);
          // cdnUrl is already correct from the presign response for Bunny
        }

        // ── Step 4: Done ───────────────────────────────────
        setCdnUrl(finalCdnUrl);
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

  // ── render ─────────────────────────────────────────────
  return (
    <View className="gap-[8px]">
      {/* main tap target */}
      <Pressable
        onPress={stage === "done" ? reset : handlePick}
        disabled={disabled || stage === "compressing" || stage === "uploading"}
      >
        <MotiView
          animate={{
            borderColor:
              stage === "done"
                ? C.greenBorder
                : stage === "error"
                  ? C.redBorder
                  : stage === "compressing" || stage === "uploading"
                    ? C.blueBorder
                    : C.cardBorder,
            backgroundColor:
              stage === "done"
                ? C.greenFaint
                : stage === "error"
                  ? C.redFaint
                  : stage === "compressing" || stage === "uploading"
                    ? C.blueFaint
                    : C.card,
          }}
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
          {/* icon */}
          <MotiView
            animate={{ scale: stage === "done" ? 1.1 : 1 }}
            transition={{ type: "spring", damping: 15, stiffness: 200 }}
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor:
                stage === "done"
                  ? "#DCFCE7"
                  : stage === "error"
                    ? "#FEE2E2"
                    : stage === "compressing" || stage === "uploading"
                      ? "#DBEAFE"
                      : C.greenFaint,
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
            ) : stage === "compressing" || stage === "uploading" ? (
              <Upload size={26} color={C.blue} strokeWidth={2} />
            ) : (
              <FileVideo size={26} color={C.green} strokeWidth={2} />
            )}
          </MotiView>

          {/* status text */}
          <View className="items-center gap-[3px]">
            <Text
              className={`text-[14px] font-bold ${
                stage === "done"
                  ? "text-[#22C55E]"
                  : stage === "error"
                    ? "text-[#EF4444]"
                    : stage === "compressing" || stage === "uploading"
                      ? "text-[#3B82F6]"
                      : "text-[#0F172A]"
              }`}
            >
              {stage === "idle"
                ? "Select Video"
                : stage === "selected"
                  ? "Starting..."
                  : stage === "compressing"
                    ? "Compressing video..."
                    : stage === "uploading"
                      ? `Uploading... ${uploadProgress}%`
                      : stage === "done"
                        ? "Upload Complete ✓"
                        : "Upload Failed"}
            </Text>

            <Text className="text-center text-[12px] font-medium text-[#94A3B8]">
              {stage === "idle"
                ? `MP4, MOV, MKV · Max ${MAX_SIZE_LABEL}`
                : stage === "compressing"
                  ? `Original: ${formatBytes(originalSize)}`
                  : stage === "uploading"
                    ? `${formatBytes(compressedSize)} · Uploading to cloud`
                    : stage === "done"
                      ? `${formatBytes(originalSize)} → ${formatBytes(compressedSize)} · Tap to replace`
                      : errorMsg}
            </Text>
          </View>
        </MotiView>
      </Pressable>

      {/* progress bar — visible during compress + upload */}
      <AnimatePresence>
        {(stage === "compressing" || stage === "uploading") && (
          <MotiView
            from={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <View className="h-[4px] overflow-hidden rounded-[4px] bg-[#E2E8F0]">
              <MotiView
                animate={{
                  width: stage === "compressing" ? "60%" : `${uploadProgress}%`,
                }}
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

      {/* compression savings badge — shown after upload */}
      <AnimatePresence>
        {stage === "done" &&
          originalSize > 0 &&
          compressedSize > 0 &&
          compressedSize < originalSize && (
            <MotiView
              from={{ opacity: 0, translateY: 4 }}
              animate={{ opacity: 1, translateY: 0 }}
              exit={{ opacity: 0, translateY: 4 }}
              transition={{ type: "spring", damping: 15, stiffness: 200 }}
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                backgroundColor: C.greenFaint,
                borderRadius: 10,
                borderWidth: 1,
                borderColor: C.greenBorder,
                paddingHorizontal: 12,
                paddingVertical: 7,
              }}
            >
              <Text className="text-[12px] font-bold text-[#22C55E]">
                {Math.round((1 - compressedSize / originalSize) * 100)}% smaller
              </Text>
              <Text className="text-[12px] font-medium text-[#94A3B8]">
                {formatBytes(originalSize)} → {formatBytes(compressedSize)}
              </Text>
            </MotiView>
          )}
      </AnimatePresence>

      {/* retry button on error */}
      <AnimatePresence>
        {stage === "error" && (
          <MotiView
            from={{ opacity: 0, translateY: 4 }}
            animate={{ opacity: 1, translateY: 0 }}
            exit={{ opacity: 0, translateY: 4 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
          >
            <Pressable onPress={reset}>
              <View className="flex-row items-center justify-center gap-[6px] rounded-[10px] border border-[#FECACA] bg-[#FEF2F2] py-[10px]">
                <X size={14} color={C.red} strokeWidth={2.5} />
                <Text className="text-[13px] font-bold text-[#EF4444]">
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
