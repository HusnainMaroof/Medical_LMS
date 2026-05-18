// ============================================================
// app/(professor)/upload.tsx
//
// Add Lecture screen — VIDEO ONLY (no pdf/document).
// Topic strategy: select existing OR create inline.
// Moti skeleton loading + staggered entry animations.
// ============================================================

import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Switch,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView, AnimatePresence } from "moti";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import {
  Sparkles,
  ChevronDown,
  ChevronRight,
  Plus,
  Trash2,
  FileVideo,
  CheckCircle2,
  BookOpen,
  Layers,
  BookMarked,
  PenLine,
  X,
} from "lucide-react-native";

import {
  useProfessorBatches,
  useProfessorBatchDetail,
  useProfessorSubjectDetail,
  useCreateLecture,
  useCreateLectureContent,
  useCreateTopic,
} from "../../hooks/useProfQuery";
import type { CreateLectureContentInput } from "../../type/professor.type";
import { VideoUploader } from "../../components/professor/VideoUploader";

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
  label: "#94A3B8",
  inputBg: "#FFFFFF",
  inputBorder: "#E8EAF0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  disabledBg: "#F1F5F9",
  disabledText: "#CBD5E1",
  red: "#EF4444",
  amber: "#F59E0B",
  amberFaint: "#FFFBEB",
  amberBorder: "#FDE68A",
  shimmer: "#EEF0F5",
  shimmerHighlight: "#F8F9FC",
};

// ── local types ────────────────────────────────────────────
interface ContentItem {
  id: string;
  url: string;
}

type TopicMode = "existing" | "new" | null;

// ── Skeleton pulse ─────────────────────────────────────────
function SkeletonBox({
  width,
  height,
  borderRadius = 10,
  delay = 0,
}: {
  width: number | string;
  height: number;
  borderRadius?: number;
  delay?: number;
}) {
  return (
    <MotiView
      from={{ opacity: 0.4 }}
      animate={{ opacity: 1 }}
      transition={{
        type: "spring",
        damping: 15,
        stiffness: 100,
        loop: true,
        delay,
      }}
      style={{
        width: width as any,
        height,
        borderRadius,
        backgroundColor: C.shimmer,
      }}
    />
  );
}

// ── Skeleton for location card ─────────────────────────────
function LocationSkeleton() {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay: 60 }}
      style={{
        backgroundColor: C.card,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: C.cardBorder,
        padding: 16,
        gap: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <SkeletonBox width={80} height={11} borderRadius={6} delay={0} />
      <SkeletonBox width="100%" height={52} borderRadius={14} delay={80} />
      <SkeletonBox width="100%" height={52} borderRadius={14} delay={160} />
      <SkeletonBox width="100%" height={52} borderRadius={14} delay={240} />
    </MotiView>
  );
}

// ── Skeleton for lecture details card ──────────────────────
function DetailSkeleton() {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 12 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay: 120 }}
      style={{
        backgroundColor: C.card,
        borderRadius: 18,
        borderWidth: 1.5,
        borderColor: C.cardBorder,
        padding: 16,
        gap: 16,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
    >
      <SkeletonBox width={100} height={11} borderRadius={6} delay={0} />
      <View className="gap-[8px]">
        <SkeletonBox width={50} height={11} borderRadius={6} delay={80} />
        <SkeletonBox width="100%" height={52} borderRadius={14} delay={80} />
      </View>
      <View className="gap-[8px]">
        <SkeletonBox width={80} height={11} borderRadius={6} delay={160} />
        <SkeletonBox width="100%" height={90} borderRadius={14} delay={160} />
      </View>
      <SkeletonBox width="100%" height={52} borderRadius={14} delay={240} />
    </MotiView>
  );
}

// ── shared sub-components ──────────────────────────────────
function FieldLabel({ text }: { text: string }) {
  return (
    <Text className="mb-2 text-[11px] font-bold uppercase tracking-[1.2px] text-[#94A3B8]">
      {text}
    </Text>
  );
}

function StyledInput({
  value,
  onChangeText,
  placeholder,
  multiline,
  autoCapitalize,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  multiline?: boolean;
  autoCapitalize?: "none" | "sentences" | "words";
}) {
  const [focused, setFocused] = useState(false);
  return (
    <MotiView
      animate={{ borderColor: focused ? C.green : C.inputBorder }}
      transition={{ type: "spring", damping: 20, stiffness: 200 }}
      style={{ borderRadius: 14, borderWidth: 1.5, overflow: "hidden" }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        multiline={multiline}
        autoCapitalize={autoCapitalize ?? "sentences"}
        autoCorrect={false}
        textAlignVertical={multiline ? "top" : "center"}
        className={`bg-white px-[14px] text-[14px] font-medium text-[#0F172A] ${
          multiline ? "h-[90px] py-[12px]" : "h-[52px] py-0"
        }`}
      />
    </MotiView>
  );
}

function PickerButton({
  icon: Icon,
  label,
  value,
  disabled,
  onPress,
}: {
  icon: any;
  label: string;
  value: string | null;
  disabled?: boolean;
  onPress: () => void;
}) {
  const isSelected = !!value;
  const borderColor = isSelected ? C.greenBorder : C.cardBorder;
  const iconColor = isSelected ? C.green : C.muted;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      className={disabled ? "opacity-50" : "opacity-100"}
    >
      <MotiView
        animate={{
          borderColor,
          backgroundColor: disabled ? C.disabledBg : C.card,
        }}
        transition={{ type: "spring", damping: 20, stiffness: 200 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderRadius: 14,
          borderWidth: 1.5,
          paddingHorizontal: 14,
          paddingVertical: 14,
          gap: 10,
        }}
      >
        <Icon size={18} color={iconColor} strokeWidth={2} />
        <Text
          className={`flex-1 text-[14px] font-semibold ${
            isSelected ? "text-[#0F172A]" : "text-[#94A3B8]"
          }`}
        >
          {value ?? label}
        </Text>
        {isSelected ? (
          <CheckCircle2 size={16} color={C.green} strokeWidth={2} />
        ) : (
          <ChevronDown size={16} color={C.muted} strokeWidth={2} />
        )}
      </MotiView>
    </Pressable>
  );
}

function DropdownList<T extends { id: string; name: string }>({
  items,
  visible,
  onSelect,
  loading,
  footer,
}: {
  items: T[];
  visible: boolean;
  onSelect: (item: T) => void;
  loading?: boolean;
  footer?: React.ReactNode;
}) {
  if (!visible) return null;
  return (
    <MotiView
      from={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
      animate={{ opacity: 1, translateY: 0, scaleY: 1 }}
      exit={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
      transition={{ type: "spring", damping: 20, stiffness: 260 }}
      style={{
        backgroundColor: C.card,
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: C.cardBorder,
        marginTop: 6,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        transformOrigin: "top",
      }}
    >
      {loading ? (
        <View className="gap-[10px] p-[18px]">
          <SkeletonBox width="60%" height={14} borderRadius={7} delay={0} />
          <SkeletonBox width="80%" height={14} borderRadius={7} delay={100} />
          <SkeletonBox width="50%" height={14} borderRadius={7} delay={200} />
        </View>
      ) : (
        <>
          {items.length === 0 && !footer && (
            <View className="p-[18px]">
              <Text className="text-center text-[14px] text-[#94A3B8]">
                None found
              </Text>
            </View>
          )}
          {items.map((item, index) => (
            <Pressable
              key={item.id}
              onPress={() => {
                Haptics.selectionAsync();
                onSelect(item);
              }}
            >
              <MotiView
                from={{ opacity: 0, translateX: -6 }}
                animate={{ opacity: 1, translateX: 0 }}
                transition={{
                  type: "spring",
                  damping: 20,
                  stiffness: 200,
                  delay: index * 40,
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: index < items.length - 1 || footer ? 1 : 0,
                  borderBottomColor: C.cardBorder,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <ChevronRight size={14} color={C.muted} strokeWidth={2} />
                <Text className="text-[14px] font-semibold text-[#0F172A]">
                  {item.name}
                </Text>
              </MotiView>
            </Pressable>
          ))}
          {footer}
        </>
      )}
    </MotiView>
  );
}

// ── Topic picker ────────────────────────────────────────────
function TopicPicker({
  subjectId,
  subjectDetailLoading,
  topicList,
  topicMode,
  selectedTopicId,
  selectedTopicName,
  newTopicName,
  topicOpen,
  onSelectExisting,
  onStartNew,
  onCancelNew,
  onNewTopicNameChange,
  onToggleOpen,
}: {
  subjectId: string | null;
  subjectDetailLoading: boolean;
  topicList: { id: string; name: string; _count: { lectures: number } }[];
  topicMode: TopicMode;
  selectedTopicId: string | null;
  selectedTopicName: string | null;
  newTopicName: string;
  topicOpen: boolean;
  onSelectExisting: (topic: { id: string; name: string }) => void;
  onStartNew: () => void;
  onCancelNew: () => void;
  onNewTopicNameChange: (v: string) => void;
  onToggleOpen: () => void;
}) {
  const displayValue =
    topicMode === "new"
      ? newTopicName.trim()
        ? `New: "${newTopicName.trim()}"`
        : "New topic..."
      : selectedTopicName;

  return (
    <View className="gap-[6px]">
      <PickerButton
        icon={BookMarked}
        label="Select or Create Topic"
        value={displayValue}
        disabled={!subjectId}
        onPress={onToggleOpen}
      />

      <AnimatePresence>
        {topicOpen && (
          <MotiView
            from={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
            animate={{ opacity: 1, translateY: 0, scaleY: 1 }}
            exit={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
            transition={{ type: "spring", damping: 20, stiffness: 260 }}
            style={{
              backgroundColor: C.card,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: C.cardBorder,
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {subjectDetailLoading ? (
              <View className="gap-[10px] p-[16px]">
                <SkeletonBox
                  width="55%"
                  height={14}
                  borderRadius={7}
                  delay={0}
                />
                <SkeletonBox
                  width="75%"
                  height={14}
                  borderRadius={7}
                  delay={100}
                />
                <SkeletonBox
                  width="40%"
                  height={14}
                  borderRadius={7}
                  delay={200}
                />
              </View>
            ) : (
              <>
                {topicList.map((topic, index) => (
                  <Pressable
                    key={topic.id}
                    onPress={() => {
                      Haptics.selectionAsync();
                      onSelectExisting(topic);
                    }}
                  >
                    <MotiView
                      from={{ opacity: 0, translateX: -6 }}
                      animate={{ opacity: 1, translateX: 0 }}
                      transition={{
                        type: "spring",
                        damping: 20,
                        stiffness: 200,
                        delay: index * 45,
                      }}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        borderBottomWidth: 1,
                        borderBottomColor: C.cardBorder,
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        backgroundColor:
                          selectedTopicId === topic.id &&
                          topicMode === "existing"
                            ? C.greenFaint
                            : C.card,
                      }}
                    >
                      <BookMarked
                        size={14}
                        color={selectedTopicId === topic.id ? C.green : C.muted}
                        strokeWidth={2}
                      />
                      <View className="flex-1">
                        <Text
                          className={`text-[14px] font-semibold ${
                            selectedTopicId === topic.id
                              ? "text-[#22C55E]"
                              : "text-[#0F172A]"
                          }`}
                        >
                          {topic.name}
                        </Text>
                        <Text className="mt-[2px] text-[11px] text-[#94A3B8]">
                          {topic._count.lectures} lecture
                          {topic._count.lectures !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      {selectedTopicId === topic.id &&
                        topicMode === "existing" && (
                          <CheckCircle2
                            size={16}
                            color={C.green}
                            strokeWidth={2}
                          />
                        )}
                    </MotiView>
                  </Pressable>
                ))}

                {/* + Create New Topic row */}
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync();
                    onStartNew();
                  }}
                >
                  <MotiView
                    animate={{
                      backgroundColor:
                        topicMode === "new" ? C.greenFaint : C.card,
                    }}
                    transition={{ type: "spring", damping: 20, stiffness: 200 }}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Plus size={15} color={C.green} strokeWidth={2.5} />
                    <Text className="text-[14px] font-bold text-[#22C55E]">
                      Create New Topic
                    </Text>
                  </MotiView>
                </Pressable>
              </>
            )}
          </MotiView>
        )}
      </AnimatePresence>

      {/* inline new topic input */}
      <AnimatePresence>
        {topicMode === "new" && (
          <MotiView
            from={{ opacity: 0, translateY: -6, scaleY: 0.94 }}
            animate={{ opacity: 1, translateY: 0, scaleY: 1 }}
            exit={{ opacity: 0, translateY: -6, scaleY: 0.94 }}
            transition={{ type: "spring", damping: 22, stiffness: 240 }}
            style={{
              backgroundColor: C.greenFaint,
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: C.greenBorder,
              padding: 14,
              gap: 10,
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-[6px]">
                <PenLine size={14} color={C.green} strokeWidth={2} />
                <Text className="text-[12px] font-bold uppercase tracking-[0.8px] text-[#22C55E]">
                  New Topic Name
                </Text>
              </View>
              <Pressable onPress={onCancelNew} hitSlop={8}>
                <X size={16} color={C.muted} strokeWidth={2} />
              </Pressable>
            </View>

            <MotiView
              animate={{
                borderColor: newTopicName.trim() ? C.green : C.greenBorder,
              }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              style={{ borderRadius: 12, borderWidth: 1.5, overflow: "hidden" }}
            >
              <TextInput
                value={newTopicName}
                onChangeText={onNewTopicNameChange}
                placeholder="e.g. Upper Limb Anatomy"
                placeholderTextColor={C.muted}
                autoFocus
                className="h-[48px] bg-white px-[14px] text-[14px] font-semibold text-[#0F172A]"
              />
            </MotiView>

            <Text className="text-[11px] font-medium text-[#22C55E]">
              Topic will be created automatically when you publish the lecture.
            </Text>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

// ── Video content item row (video only) ────────────────────
function VideoContentRow({
  item,
  index,
  onChange,
  onRemove,
}: {
  item: ContentItem;
  index: number;
  onChange: (id: string, url: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -14, scaleX: 0.97 }}
      animate={{ opacity: 1, translateX: 0, scaleX: 1 }}
      exit={{ opacity: 0, translateX: -14, scaleX: 0.97 }}
      transition={{
        type: "spring",
        damping: 20,
        stiffness: 220,
        delay: index * 60,
      }}
      style={{
        backgroundColor: C.card,
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: item.url ? C.greenBorder : C.cardBorder,
        padding: 14,
        gap: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
      }}
    >
      {/* header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-[8px]">
          <View className="h-[28px] w-[28px] items-center justify-center rounded-[8px] border border-[#86EFAC] bg-[#F0FDF4]">
            <FileVideo size={13} color={C.green} strokeWidth={2} />
          </View>
          <Text className="text-[11px] font-bold tracking-[0.8px] text-[#94A3B8]">
            VIDEO {index + 1}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onRemove(item.id);
          }}
          hitSlop={8}
        >
          <Trash2 size={16} color={C.red} strokeWidth={2} />
        </Pressable>
      </View>

      {/* VideoUploader — the only content type */}
      <VideoUploader
        onUploadComplete={(cdnUrl) => onChange(item.id, cdnUrl)}
        onError={(msg) => Alert.alert("Upload Failed", msg)}
      />
    </MotiView>
  );
}

// ── main screen ────────────────────────────────────────────
export default function AddLecture() {
  const router = useRouter();

  // ── picker state ───────────────────────────────────────
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [selectedBatchName, setSelectedBatchName] = useState<string | null>(
    null,
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(
    null,
  );
  const [selectedSubjectName, setSelectedSubjectName] = useState<string | null>(
    null,
  );

  const [topicMode, setTopicMode] = useState<TopicMode>(null);
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [selectedTopicName, setSelectedTopicName] = useState<string | null>(
    null,
  );
  const [newTopicName, setNewTopicName] = useState("");
  const [topicOpen, setTopicOpen] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);

  // ── lecture form ───────────────────────────────────────
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [contents, setContents] = useState<ContentItem[]>([]);

  // ── page ready ─────────────────────────────────────────
  const [pageReady, setPageReady] = useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setPageReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  // ── queries ────────────────────────────────────────────
  const { data: batches, isLoading: batchesLoading } = useProfessorBatches();
  const { data: batchDetail, isLoading: batchDetailLoading } =
    useProfessorBatchDetail(selectedBatchId ?? "");
  const { data: subjectDetail, isLoading: subjectDetailLoading } =
    useProfessorSubjectDetail(selectedSubjectId ?? "");

  // ── mutations ──────────────────────────────────────────
  const createTopic = useCreateTopic();
  const createLecture = useCreateLecture();
  const createContent = useCreateLectureContent();

  // ── content helpers ────────────────────────────────────
  const addVideoItem = useCallback(() => {
    Haptics.selectionAsync();
    setContents((prev) => [...prev, { id: Date.now().toString(), url: "" }]);
  }, []);

  const updateVideoUrl = useCallback((id: string, url: string) => {
    setContents((prev) =>
      prev.map((item) => (item.id === id ? { ...item, url } : item)),
    );
  }, []);

  const removeVideoItem = useCallback((id: string) => {
    setContents((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // ── picker handlers ────────────────────────────────────
  const handleSelectBatch = (batch: { id: string; name: string }) => {
    setSelectedBatchId(batch.id);
    setSelectedBatchName(batch.name);
    setSelectedSubjectId(null);
    setSelectedSubjectName(null);
    setTopicMode(null);
    setSelectedTopicId(null);
    setSelectedTopicName(null);
    setNewTopicName("");
    setBatchOpen(false);
  };

  const handleSelectSubject = (subject: { id: string; name: string }) => {
    setSelectedSubjectId(subject.id);
    setSelectedSubjectName(subject.name);
    setTopicMode(null);
    setSelectedTopicId(null);
    setSelectedTopicName(null);
    setNewTopicName("");
    setSubjectOpen(false);
  };

  const handleSelectExistingTopic = (topic: { id: string; name: string }) => {
    setTopicMode("existing");
    setSelectedTopicId(topic.id);
    setSelectedTopicName(topic.name);
    setNewTopicName("");
    setTopicOpen(false);
  };

  const handleStartNewTopic = () => {
    setTopicMode("new");
    setSelectedTopicId(null);
    setSelectedTopicName(null);
    setTopicOpen(false);
  };

  const handleCancelNewTopic = () => {
    setTopicMode(null);
    setNewTopicName("");
  };

  // ── derived state ──────────────────────────────────────
  const topicReady =
    (topicMode === "existing" && !!selectedTopicId) ||
    (topicMode === "new" && newTopicName.trim().length > 0);

  const videosPending = contents.some((c) => !c.url);

  const canSubmit =
    topicReady &&
    title.trim().length > 0 &&
    !videosPending &&
    !createLecture.isPending &&
    !createTopic.isPending;

  const isSubmitting =
    createTopic.isPending || createLecture.isPending || createContent.isPending;

  const subjectList = batchDetail?.subjects ?? [];
  const topicList = subjectDetail?.topics ?? [];

  // ── submit ─────────────────────────────────────────────
  const handleSubmit = async () => {
    if (!canSubmit) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    try {
      let finalTopicId = selectedTopicId!;

      if (topicMode === "new") {
        const newTopic = await createTopic.mutateAsync({
          subjectId: selectedSubjectId!,
          input: { name: newTopicName.trim() },
        });
        finalTopicId = newTopic.id;
      }

      const lecture = await createLecture.mutateAsync({
        topicId: finalTopicId,
        input: {
          title: title.trim(),
          description: description.trim() || undefined,
          isFree,
        },
      });

      for (const item of contents) {
        if (!item.url.trim()) continue;
        const payload: CreateLectureContentInput = {
          type: "video",
          url: item.url.trim(),
        };
        await createContent.mutateAsync({
          lectureId: lecture.id,
          input: payload,
        });
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      const topicLabel =
        topicMode === "new" ? newTopicName.trim() : selectedTopicName;

      Alert.alert(
        "Lecture Published",
        `"${title.trim()}" added to ${topicLabel}${
          topicMode === "new" ? " (new topic created)" : ""
        }${
          contents.length > 0
            ? ` with ${contents.length} video${contents.length > 1 ? "s" : ""}`
            : ""
        }.`,
        [
          {
            text: "Add Another",
            onPress: () => {
              setTitle("");
              setDescription("");
              setIsFree(false);
              setContents([]);
              if (topicMode === "new") {
                setTopicMode(null);
                setNewTopicName("");
              }
            },
          },
          { text: "Done", style: "default", onPress: () => router.back() },
        ],
      );
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        "Failed",
        err?.response?.data?.message ?? "Something went wrong.",
      );
    }
  };

  const submitLabel = () => {
    if (!selectedSubjectId) return "Select a subject first";
    if (!topicReady) return "Select or create a topic";
    if (!title.trim()) return "Enter a lecture title";
    if (videosPending) return "Waiting for uploads...";
    if (topicMode === "new") return "Create topic & publish";
    return "Publish Lecture";
  };

  // ── render skeleton while page boots ──────────────────
  if (!pageReady) {
    return (
      <SafeAreaView className="flex-1 bg-[#F7F8FC]">
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerClassName="gap-[22px] px-[22px] pb-[60px] pt-[28px]"
        >
          {/* header skeleton */}
          <View className="flex-row items-center gap-[12px]">
            <SkeletonBox width={44} height={44} borderRadius={14} delay={0} />
            <View className="gap-[6px]">
              <SkeletonBox
                width={130}
                height={20}
                borderRadius={8}
                delay={60}
              />
              <SkeletonBox
                width={200}
                height={13}
                borderRadius={6}
                delay={120}
              />
            </View>
          </View>
          <LocationSkeleton />
          <DetailSkeleton />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={80}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-[22px] px-[22px] pb-[60px] pt-[28px]">
            {/* ── header ── */}
            <MotiView
              from={{ opacity: 0, translateY: -12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View className="h-[44px] w-[44px] items-center justify-center rounded-[14px] border border-[#86EFAC] bg-[#F0FDF4]">
                <Sparkles size={22} color={C.green} strokeWidth={2} />
              </View>
              <View>
                <Text className="text-[22px] font-extrabold tracking-[-0.4px] text-[#0F172A]">
                  Add Lecture
                </Text>
                <Text className="mt-[2px] text-[13px] font-medium text-[#94A3B8]">
                  {topicMode === "new" && newTopicName.trim()
                    ? `New topic: "${newTopicName.trim()}"`
                    : selectedTopicName
                      ? `Topic: ${selectedTopicName}`
                      : "Select subject → pick or create topic"}
                </Text>
              </View>
            </MotiView>

            {/* ── location pickers ── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                damping: 22,
                stiffness: 200,
                delay: 60,
              }}
              style={{
                backgroundColor: C.card,
                borderRadius: 18,
                borderWidth: 1.5,
                borderColor: C.cardBorder,
                padding: 16,
                gap: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text className="mb-[2px] text-[11px] font-bold uppercase tracking-[1.2px] text-[#94A3B8]">
                Location
              </Text>

              {/* Batch */}
              <PickerButton
                icon={BookOpen}
                label="Select Batch"
                value={selectedBatchName}
                onPress={() => {
                  setBatchOpen((o) => !o);
                  setSubjectOpen(false);
                  setTopicOpen(false);
                }}
              />
              <DropdownList
                items={(batches ?? []).map((b) => ({ id: b.id, name: b.name }))}
                visible={batchOpen}
                onSelect={handleSelectBatch}
                loading={batchesLoading}
              />

              {/* Subject */}
              <PickerButton
                icon={Layers}
                label="Select Subject"
                value={selectedSubjectName}
                disabled={!selectedBatchId}
                onPress={() => {
                  setSubjectOpen((o) => !o);
                  setBatchOpen(false);
                  setTopicOpen(false);
                }}
              />
              <DropdownList
                items={subjectList.map((s) => ({ id: s.id, name: s.name }))}
                visible={subjectOpen}
                onSelect={handleSelectSubject}
                loading={batchDetailLoading}
              />

              {/* Topic */}
              <TopicPicker
                subjectId={selectedSubjectId}
                subjectDetailLoading={subjectDetailLoading}
                topicList={topicList}
                topicMode={topicMode}
                selectedTopicId={selectedTopicId}
                selectedTopicName={selectedTopicName}
                newTopicName={newTopicName}
                topicOpen={topicOpen}
                onSelectExisting={handleSelectExistingTopic}
                onStartNew={handleStartNewTopic}
                onCancelNew={handleCancelNewTopic}
                onNewTopicNameChange={setNewTopicName}
                onToggleOpen={() => {
                  setTopicOpen((o) => !o);
                  setBatchOpen(false);
                  setSubjectOpen(false);
                }}
              />
            </MotiView>

            {/* ── lecture details ── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                damping: 22,
                stiffness: 200,
                delay: 120,
              }}
              style={{
                backgroundColor: C.card,
                borderRadius: 18,
                borderWidth: 1.5,
                borderColor: C.cardBorder,
                padding: 16,
                gap: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text className="text-[11px] font-bold uppercase tracking-[1.2px] text-[#94A3B8]">
                Lecture Details
              </Text>

              <View>
                <FieldLabel text="Title *" />
                <StyledInput
                  value={title}
                  onChangeText={setTitle}
                  placeholder="e.g. Muscles of the Upper Limb"
                />
              </View>

              <View>
                <FieldLabel text="Description" />
                <StyledInput
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Brief overview of this lecture..."
                  multiline
                />
              </View>

              {/* Free preview toggle */}
              <MotiView
                animate={{
                  backgroundColor: isFree ? C.greenFaint : C.bg,
                  borderColor: isFree ? C.greenBorder : C.cardBorder,
                }}
                transition={{ type: "spring", damping: 20, stiffness: 200 }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  borderRadius: 14,
                  borderWidth: 1.5,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                }}
              >
                <View className="gap-[2px]">
                  <Text className="text-[14px] font-bold text-[#0F172A]">
                    Free Preview
                  </Text>
                  <Text className="text-[12px] font-medium text-[#94A3B8]">
                    Visible without paid enrollment
                  </Text>
                </View>
                <Switch
                  value={isFree}
                  onValueChange={(v) => {
                    setIsFree(v);
                    Haptics.selectionAsync();
                  }}
                  trackColor={{ false: C.mutedLight, true: C.green }}
                  thumbColor="#FFFFFF"
                />
              </MotiView>
            </MotiView>

            {/* ── video content items ── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                damping: 22,
                stiffness: 200,
                delay: 180,
              }}
              style={{ gap: 12 }}
            >
              <View className="flex-row items-center justify-between">
                <FieldLabel text={`Videos (${contents.length})`} />
                <Pressable
                  onPress={addVideoItem}
                  className="flex-row items-center gap-[4px] rounded-[10px] border border-[#86EFAC] bg-[#F0FDF4] px-[12px] py-[6px]"
                >
                  <Plus size={13} color={C.green} strokeWidth={2.5} />
                  <Text className="text-[12px] font-bold text-[#22C55E]">
                    Add Video
                  </Text>
                </Pressable>
              </View>

              {contents.length === 0 ? (
                <MotiView
                  from={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", damping: 20, stiffness: 220 }}
                  style={{
                    backgroundColor: C.card,
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderStyle: "dashed",
                    borderColor: C.cardBorder,
                    padding: 36,
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View className="mb-[4px] h-[52px] w-[52px] items-center justify-center rounded-[16px] border border-[#86EFAC] bg-[#F0FDF4]">
                    <FileVideo size={24} color={C.green} strokeWidth={1.5} />
                  </View>
                  <Text className="text-center text-[14px] font-bold text-[#0F172A]">
                    No videos yet
                  </Text>
                  <Text className="text-center text-[12px] leading-[18px] text-[#94A3B8]">
                    Tap "Add Video" to attach one or more videos to this lecture
                  </Text>
                </MotiView>
              ) : (
                <AnimatePresence>
                  {contents.map((item, index) => (
                    <VideoContentRow
                      key={item.id}
                      item={item}
                      index={index}
                      onChange={updateVideoUrl}
                      onRemove={removeVideoItem}
                    />
                  ))}
                </AnimatePresence>
              )}

              {/* upload pending warning */}
              <AnimatePresence>
                {videosPending && contents.length > 0 && (
                  <MotiView
                    from={{ opacity: 0, translateY: -4 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    exit={{ opacity: 0, translateY: -4 }}
                    transition={{ type: "spring", damping: 20, stiffness: 200 }}
                    style={{
                      backgroundColor: C.amberFaint,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: C.amberBorder,
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                    }}
                  >
                    <Text className="text-[12px] font-semibold text-[#F59E0B]">
                      Waiting for video uploads to complete before publishing.
                    </Text>
                  </MotiView>
                )}
              </AnimatePresence>
            </MotiView>

            {/* ── new topic banner ── */}
            <AnimatePresence>
              {topicMode === "new" && newTopicName.trim() && (
                <MotiView
                  from={{ opacity: 0, translateY: 8 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  exit={{ opacity: 0, translateY: 8 }}
                  transition={{ type: "spring", damping: 20, stiffness: 200 }}
                  style={{
                    backgroundColor: C.greenFaint,
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: C.greenBorder,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <PenLine size={16} color={C.green} strokeWidth={2} />
                  <Text className="flex-1 text-[13px] font-semibold text-[#22C55E]">
                    Will create topic "{newTopicName.trim()}" under{" "}
                    {selectedSubjectName}
                  </Text>
                </MotiView>
              )}
            </AnimatePresence>

            {/* ── submit ── */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                damping: 22,
                stiffness: 200,
                delay: 220,
              }}
            >
              <Pressable onPress={handleSubmit} disabled={!canSubmit}>
                <MotiView
                  animate={{
                    backgroundColor: canSubmit ? C.green : C.disabledBg,
                    scale: isSubmitting ? 0.97 : 1,
                  }}
                  transition={{ type: "spring", damping: 16, stiffness: 200 }}
                  style={{
                    height: 56,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: C.green,
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: canSubmit ? 0.28 : 0,
                    shadowRadius: 16,
                    elevation: canSubmit ? 6 : 0,
                  }}
                >
                  {isSubmitting ? (
                    <View className="flex-row items-center gap-[10px]">
                      <ActivityIndicator color="#FFFFFF" />
                      <Text className="text-[14px] font-bold text-white">
                        {createTopic.isPending
                          ? "Creating topic..."
                          : createLecture.isPending
                            ? "Creating lecture..."
                            : "Uploading content..."}
                      </Text>
                    </View>
                  ) : (
                    <Text
                      className={`text-[15px] font-extrabold tracking-[0.2px] ${
                        canSubmit ? "text-white" : "text-[#CBD5E1]"
                      }`}
                    >
                      {submitLabel()}
                    </Text>
                  )}
                </MotiView>
              </Pressable>
            </MotiView>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
