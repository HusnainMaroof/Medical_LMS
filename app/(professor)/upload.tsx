import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView } from "moti";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import {
  FileVideo,
  FileText,
  CheckCircle2,
  Upload,
  Sparkles,
} from "lucide-react-native";

// ── tokens ─────────────────────────────────────────────────
const C = {
  bg: "#F7F8FC",
  card: "#FFFFFF",
  cardBorder: "#E8EAF0",
  green: "#22C55E",
  greenDim: "#16A34A",
  greenFaint: "#F0FDF4",
  greenBorder: "#86EFAC",
  muted: "#94A3B8",
  mutedLight: "#E2E8F0",
  label: "#94A3B8",
  inputBg: "#FFFFFF",
  inputBorder: "#E8EAF0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  disabledBg: "#F1F5F9",
  disabledText: "#CBD5E1",
};

// ── upload box ─────────────────────────────────────────────
function UploadBox({
  icon: Icon,
  label,
  hint,
  uploaded,
  onPress,
  delay = 0,
}: {
  icon: any;
  label: string;
  hint: string;
  uploaded: boolean;
  onPress: () => void;
  delay?: number;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 420, delay }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
      >
        <MotiView
          animate={{ scale: pressed ? 0.97 : 1 }}
          transition={{ type: "spring", damping: 18, stiffness: 260 }}
          style={{
            borderRadius: 20,
            borderWidth: 1.5,
            borderStyle: uploaded ? "solid" : "dashed",
            borderColor: uploaded ? C.greenBorder : C.cardBorder,
            backgroundColor: uploaded ? C.greenFaint : C.card,
            padding: 22,
            alignItems: "center",
            gap: 10,
            // card shadow
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          {/* icon circle */}
          <MotiView
            animate={{
              scale: uploaded ? 1 : 1,
              backgroundColor: uploaded ? "#DCFCE7" : "#F0FDF4",
            }}
            transition={{ type: "spring", damping: 12 }}
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {uploaded ? (
              <MotiView
                from={{ scale: 0, rotate: "-30deg" }}
                animate={{ scale: 1, rotate: "0deg" }}
                transition={{ type: "spring", damping: 12, stiffness: 200 }}
              >
                <CheckCircle2 size={28} color={C.green} strokeWidth={2} />
              </MotiView>
            ) : (
              <Icon size={28} color={C.green} strokeWidth={2} />
            )}
          </MotiView>

          {/* label — plain Text, no MotiText to avoid type errors */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: uploaded ? C.green : C.textPrimary,
            }}
          >
            {uploaded ? "Uploaded ✓" : label}
          </Text>

          {!uploaded && (
            <Text style={{ fontSize: 12, color: C.muted, fontWeight: "500" }}>
              {hint}
            </Text>
          )}
        </MotiView>
      </Pressable>
    </MotiView>
  );
}

// ── field label ────────────────────────────────────────────
function FieldLabel({ text }: { text: string }) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: "700",
        color: C.label,
        textTransform: "uppercase",
        letterSpacing: 1.2,
        marginBottom: 10,
      }}
    >
      {text}
    </Text>
  );
}

// ── chip — type-safe, no MotiText ─────────────────────────
function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress}>
      <MotiView
        animate={{
          backgroundColor: selected ? C.green : C.card,
          borderColor: selected ? C.green : C.cardBorder,
          scale: selected ? 1.04 : 1,
        }}
        transition={{ type: "spring", damping: 16, stiffness: 220 }}
        style={{
          paddingHorizontal: 16,
          paddingVertical: 10,
          borderRadius: 12,
          borderWidth: 1.5,
          // card shadow
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 4,
          elevation: 1,
        }}
      >
        {/* plain Text — MotiText causes 'color' type error */}
        <Text
          style={{
            fontSize: 13,
            fontWeight: "700",
            color: selected ? "#FFFFFF" : C.textSecondary,
          }}
        >
          {label}
        </Text>
      </MotiView>
    </Pressable>
  );
}

// ── screen ─────────────────────────────────────────────────
export default function UploadClass() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Anatomy");
  const [selectedWeek, setSelectedWeek] = useState("Week 1");
  const [videoUploaded, setVideoUploaded] = useState(false);
  const [pdfUploaded, setPdfUploaded] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [titleFocused, setTitleFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);

  const progress = useSharedValue(0);
  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  const handleFakeUpload = (type: "video" | "pdf") => {
    progress.value = 0;
    progress.value = withTiming(1, { duration: 2000 });
    Haptics.selectionAsync();
    setTimeout(() => {
      type === "video" ? setVideoUploaded(true) : setPdfUploaded(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 2000);
  };

  const handlePublish = () => {
    if (!title) return;
    setPublishing(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      setPublishing(false);
      setTitle("");
      setDescription("");
      setVideoUploaded(false);
      setPdfUploaded(false);
      progress.value = 0;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, 1800);
  };

  const SUBJECTS = [
    "Anatomy",
    "Physiology",
    "Pharmacology",
    "Pathology",
    "Microbiology",
  ];
  const WEEKS = ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"];
  const canPublish = !!title && !publishing;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View
          style={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 48 }}
        >
          {/* ── header ── */}
          <MotiView
            from={{ opacity: 0, translateY: -12 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 500 }}
            style={{
              marginBottom: 32,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                backgroundColor: C.greenFaint,
                borderWidth: 1,
                borderColor: C.greenBorder,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Sparkles size={22} color={C.green} strokeWidth={2} />
            </View>
            <View>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: C.textPrimary,
                  letterSpacing: -0.4,
                }}
              >
                Upload Lecture
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: C.muted,
                  fontWeight: "500",
                  marginTop: 2,
                }}
              >
                Add a new lecture to your subject
              </Text>
            </View>
          </MotiView>

          {/* ── lecture title ── */}
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 60 }}
            style={{ marginBottom: 22 }}
          >
            <FieldLabel text="Lecture Title" />
            <MotiView
              animate={{
                borderColor: titleFocused
                  ? C.green
                  : title
                    ? C.greenBorder
                    : C.inputBorder,
              }}
              transition={{ type: "timing", duration: 200 }}
              style={{ borderRadius: 16, borderWidth: 1.5, overflow: "hidden" }}
            >
              <TextInput
                value={title}
                onChangeText={setTitle}
                onFocus={() => setTitleFocused(true)}
                onBlur={() => setTitleFocused(false)}
                placeholder="e.g. Muscles of the Upper Limb"
                placeholderTextColor={C.muted}
                style={{
                  backgroundColor: C.inputBg,
                  paddingHorizontal: 16,
                  height: 54,
                  fontSize: 15,
                  fontWeight: "500",
                  color: C.textPrimary,
                }}
              />
            </MotiView>
          </MotiView>

          {/* ── subject ── */}
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 110 }}
            style={{ marginBottom: 22 }}
          >
            <FieldLabel text="Subject" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {SUBJECTS.map((s) => (
                  <Chip
                    key={s}
                    label={s}
                    selected={selectedSubject === s}
                    onPress={() => {
                      setSelectedSubject(s);
                      Haptics.selectionAsync();
                    }}
                  />
                ))}
              </View>
            </ScrollView>
          </MotiView>

          {/* ── week ── */}

          {/* ── description ── */}
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 200 }}
            style={{ marginBottom: 22 }}
          >
            <FieldLabel text="Description" />
            <MotiView
              animate={{ borderColor: descFocused ? C.green : C.inputBorder }}
              transition={{ type: "timing", duration: 200 }}
              style={{ borderRadius: 16, borderWidth: 1.5, overflow: "hidden" }}
            >
              <TextInput
                value={description}
                onChangeText={setDescription}
                onFocus={() => setDescFocused(true)}
                onBlur={() => setDescFocused(false)}
                placeholder="Brief overview of this lecture..."
                placeholderTextColor={C.muted}
                multiline
                style={{
                  backgroundColor: C.inputBg,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  fontSize: 15,
                  fontWeight: "500",
                  color: C.textPrimary,
                  height: 100,
                  textAlignVertical: "top",
                }}
              />
            </MotiView>
          </MotiView>

          {/* ── files ── */}
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 240 }}
            style={{ marginBottom: 22 }}
          >
            <FieldLabel text="Files" />
            <View style={{ gap: 12 }}>
              <UploadBox
                icon={FileVideo}
                label="Upload Video"
                hint="MP4, MOV up to 2GB"
                uploaded={videoUploaded}
                onPress={() => handleFakeUpload("video")}
                delay={260}
              />
              <UploadBox
                icon={FileText}
                label="Upload PDF Notes"
                hint="PDF up to 50MB"
                uploaded={pdfUploaded}
                onPress={() => handleFakeUpload("pdf")}
                delay={310}
              />

              {/* progress bar */}
              {(!videoUploaded || !pdfUploaded) && (
                <View
                  style={{
                    height: 4,
                    backgroundColor: C.mutedLight,
                    borderRadius: 4,
                    overflow: "hidden",
                  }}
                >
                  <Animated.View
                    style={[
                      { height: 4, backgroundColor: C.green, borderRadius: 4 },
                      progressStyle,
                    ]}
                  />
                </View>
              )}
            </View>
          </MotiView>

          {/* ── publish button ── */}
          <MotiView
            from={{ opacity: 0, translateY: 14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 300 }}
          >
            <Pressable onPress={handlePublish} disabled={!canPublish}>
              <MotiView
                animate={{
                  backgroundColor: canPublish ? C.green : C.disabledBg,
                  scale: publishing ? 0.97 : 1,
                }}
                transition={{ type: "spring", damping: 16, stiffness: 200 }}
                style={{
                  height: 56,
                  borderRadius: 16,
                  alignItems: "center",
                  justifyContent: "center",
                  flexDirection: "row",
                  gap: 10,
                  shadowColor: C.green,
                  shadowOffset: { width: 0, height: 8 },
                  shadowOpacity: canPublish ? 0.3 : 0,
                  shadowRadius: 16,
                  elevation: canPublish ? 8 : 0,
                }}
              >
                {publishing ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Upload
                      size={18}
                      color={canPublish ? "#FFFFFF" : C.disabledText}
                      strokeWidth={2.5}
                    />
                    <Text
                      style={{
                        color: canPublish ? "#FFFFFF" : C.disabledText,
                        fontSize: 15,
                        fontWeight: "800",
                        letterSpacing: 0.2,
                      }}
                    >
                      Publish Lecture
                    </Text>
                  </>
                )}
              </MotiView>
            </Pressable>
          </MotiView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
