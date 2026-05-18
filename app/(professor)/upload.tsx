// ============================================================
// app/(professor)/upload.tsx
// NativeWind v4 + Moti animations + skeleton boot screen
// VIDEO ONLY — no pdf / document content types
// Topic: select existing OR create inline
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

// ── Skeleton pulse ─────────────────────────────────────────
function Pulse({
  delay = 0,
  h = 16,
  r = 10,
  style: s,
}: {
  delay?: number;
  h?: number;
  r?: number;
  style?: any;
}) {
  return (
    <MotiView
      from={{ opacity: 0.3 }}
      animate={{ opacity: 0.9 }}
      transition={{ type: "timing", duration: 850, loop: true, delay }}
      style={[{ height: h, borderRadius: r, backgroundColor: "#E2E8F0" }, s]}
    />
  );
}

// ── Boot skeleton ──────────────────────────────────────────
function BootSkeleton() {
  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 28,
          gap: 22,
        }}
      >
        {/* header */}
        <View className="flex-row items-center gap-3">
          <Pulse h={44} r={14} delay={0} style={{ width: 44 }} />
          <View style={{ gap: 6 }}>
            <Pulse h={20} r={8} delay={60} style={{ width: 130 }} />
            <Pulse h={13} r={6} delay={120} style={{ width: 200 }} />
          </View>
        </View>
        {/* location card */}
        <View
          className="bg-white rounded-[18px] border border-slate-100 p-4"
          style={{ gap: 10 }}
        >
          <Pulse h={11} r={6} delay={80} style={{ width: 70 }} />
          <Pulse h={52} r={14} delay={140} />
          <Pulse h={52} r={14} delay={200} />
          <Pulse h={52} r={14} delay={260} />
        </View>
        {/* detail card */}
        <View
          className="bg-white rounded-[18px] border border-slate-100 p-4"
          style={{ gap: 14 }}
        >
          <Pulse h={11} r={6} delay={180} style={{ width: 100 }} />
          <Pulse h={52} r={14} delay={220} />
          <Pulse h={88} r={14} delay={280} />
          <Pulse h={52} r={14} delay={340} />
        </View>
        {/* CTA */}
        <Pulse h={56} r={16} delay={400} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ── Picker button ──────────────────────────────────────────
function PickerButton({
  icon: Icon,
  label,
  value,
  disabled,
  onPress,
  accent = "green",
}: {
  icon: any;
  label: string;
  value: string | null;
  disabled?: boolean;
  onPress: () => void;
  accent?: "green" | "violet";
}) {
  const borderColor = value
    ? accent === "violet"
      ? "#DDD6FE"
      : "#86EFAC"
    : "#E8EAF0";
  const iconColor = value
    ? accent === "violet"
      ? "#8B5CF6"
      : "#22C55E"
    : "#94A3B8";
  return (
    <Pressable onPress={disabled ? undefined : onPress} disabled={disabled}>
      <MotiView
        animate={{
          borderColor,
          backgroundColor: disabled ? "#F1F5F9" : "#fff",
        }}
        transition={{ type: "timing", duration: 200 }}
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderRadius: 14,
          borderWidth: 1.5,
          paddingHorizontal: 14,
          paddingVertical: 14,
          gap: 10,
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Icon size={18} color={iconColor} strokeWidth={2} />
        <Text
          style={{
            flex: 1,
            fontSize: 14,
            fontWeight: "600",
            color: value ? "#0F172A" : "#94A3B8",
          }}
        >
          {value ?? label}
        </Text>
        {value ? (
          <CheckCircle2
            size={16}
            color={accent === "violet" ? "#8B5CF6" : "#22C55E"}
            strokeWidth={2}
          />
        ) : (
          <ChevronDown size={16} color="#94A3B8" strokeWidth={2} />
        )}
      </MotiView>
    </Pressable>
  );
}

// ── Dropdown list ──────────────────────────────────────────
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
      transition={{ type: "spring", damping: 22, stiffness: 260 }}
      style={{
        backgroundColor: "#fff",
        borderRadius: 14,
        borderWidth: 1.5,
        borderColor: "#E8EAF0",
        marginTop: 6,
        overflow: "hidden",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
      }}
    >
      {loading ? (
        <View className="p-4" style={{ gap: 10 }}>
          <Pulse h={14} r={7} delay={0} style={{ width: "60%" }} />
          <Pulse h={14} r={7} delay={100} style={{ width: "80%" }} />
          <Pulse h={14} r={7} delay={200} style={{ width: "50%" }} />
        </View>
      ) : (
        <>
          {items.length === 0 && !footer && (
            <View className="p-4 items-center">
              <Text className="text-slate-400 text-[14px]">None found</Text>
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
                  type: "timing",
                  duration: 200,
                  delay: index * 40,
                }}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  borderBottomWidth: index < items.length - 1 || footer ? 1 : 0,
                  borderBottomColor: "#E8EAF0",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <ChevronRight size={14} color="#94A3B8" strokeWidth={2} />
                <Text className="text-[14px] font-semibold text-slate-900">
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

// ── Topic picker ───────────────────────────────────────────
type TopicMode = "existing" | "new" | null;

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
  onSelectExisting: (t: { id: string; name: string }) => void;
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
    <View style={{ gap: 6 }}>
      <PickerButton
        icon={BookMarked}
        label="Select or Create Topic"
        value={displayValue}
        disabled={!subjectId}
        onPress={onToggleOpen}
        accent={topicMode === "new" ? "violet" : "green"}
      />

      <AnimatePresence>
        {topicOpen && (
          <MotiView
            from={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
            animate={{ opacity: 1, translateY: 0, scaleY: 1 }}
            exit={{ opacity: 0, translateY: -8, scaleY: 0.92 }}
            transition={{ type: "spring", damping: 22, stiffness: 260 }}
            style={{
              backgroundColor: "#fff",
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: "#E8EAF0",
              overflow: "hidden",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.08,
              shadowRadius: 12,
              elevation: 4,
            }}
          >
            {subjectDetailLoading ? (
              <View className="p-4" style={{ gap: 10 }}>
                <Pulse h={14} r={7} delay={0} style={{ width: "55%" }} />
                <Pulse h={14} r={7} delay={100} style={{ width: "75%" }} />
                <Pulse h={14} r={7} delay={200} style={{ width: "40%" }} />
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
                        type: "timing",
                        duration: 200,
                        delay: index * 45,
                      }}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 14,
                        borderBottomWidth: 1,
                        borderBottomColor: "#E8EAF0",
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 10,
                        backgroundColor:
                          selectedTopicId === topic.id &&
                          topicMode === "existing"
                            ? "#F0FDF4"
                            : "#fff",
                      }}
                    >
                      <BookMarked
                        size={14}
                        color={
                          selectedTopicId === topic.id ? "#22C55E" : "#94A3B8"
                        }
                        strokeWidth={2}
                      />
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 14,
                            fontWeight: "600",
                            color:
                              selectedTopicId === topic.id
                                ? "#22C55E"
                                : "#0F172A",
                          }}
                        >
                          {topic.name}
                        </Text>
                        <Text className="text-[11px] text-slate-400 mt-0.5">
                          {topic._count.lectures} lecture
                          {topic._count.lectures !== 1 ? "s" : ""}
                        </Text>
                      </View>
                      {selectedTopicId === topic.id &&
                        topicMode === "existing" && (
                          <CheckCircle2
                            size={16}
                            color="#22C55E"
                            strokeWidth={2}
                          />
                        )}
                    </MotiView>
                  </Pressable>
                ))}
                <Pressable
                  onPress={() => {
                    Haptics.selectionAsync();
                    onStartNew();
                  }}
                >
                  <MotiView
                    animate={{
                      backgroundColor: topicMode === "new" ? "#F5F3FF" : "#fff",
                    }}
                    transition={{ type: "timing", duration: 160 }}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 14,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Plus size={15} color="#8B5CF6" strokeWidth={2.5} />
                    <Text className="text-[14px] font-bold text-violet-600">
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
              backgroundColor: "#F5F3FF",
              borderRadius: 14,
              borderWidth: 1.5,
              borderColor: "#DDD6FE",
              padding: 14,
              gap: 10,
            }}
          >
            <View className="flex-row items-center justify-between">
              <View className="flex-row items-center gap-1.5">
                <PenLine size={14} color="#8B5CF6" strokeWidth={2} />
                <Text className="text-[12px] font-bold text-violet-600 uppercase tracking-wider">
                  New Topic Name
                </Text>
              </View>
              <Pressable onPress={onCancelNew} hitSlop={8}>
                <X size={16} color="#94A3B8" strokeWidth={2} />
              </Pressable>
            </View>
            <MotiView
              animate={{
                borderColor: newTopicName.trim() ? "#8B5CF6" : "#DDD6FE",
              }}
              transition={{ type: "timing", duration: 180 }}
              style={{ borderRadius: 12, borderWidth: 1.5, overflow: "hidden" }}
            >
              <TextInput
                value={newTopicName}
                onChangeText={onNewTopicNameChange}
                placeholder="e.g. Upper Limb Anatomy"
                placeholderTextColor="#CBD5E1"
                autoFocus
                style={{
                  backgroundColor: "#fff",
                  paddingHorizontal: 14,
                  height: 48,
                  fontSize: 14,
                  fontWeight: "600",
                  color: "#0F172A",
                }}
              />
            </MotiView>
            <Text className="text-[11px] text-violet-500 font-medium">
              Topic will be created automatically when you publish.
            </Text>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}

// ── Video content row (video only) ─────────────────────────
interface VideoItem {
  id: string;
  url: string;
}

function VideoContentRow({
  item,
  index,
  onChange,
  onRemove,
}: {
  item: VideoItem;
  index: number;
  onChange: (id: string, url: string) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateX: -14, scaleX: 0.97 }}
      animate={{ opacity: 1, translateX: 0, scaleX: 1 }}
      transition={{
        type: "spring",
        damping: 20,
        stiffness: 220,
        delay: index * 60,
      }}
      style={{
        backgroundColor: "#fff",
        borderRadius: 16,
        borderWidth: 1.5,
        borderColor: item.url ? "#86EFAC" : "#E8EAF0",
        padding: 14,
        gap: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 1,
        marginBottom: 12,
      }}
    >
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2">
          <View className="w-7 h-7 rounded-lg bg-green-50 border border-green-200 items-center justify-center">
            <FileVideo size={13} color="#22C55E" strokeWidth={2} />
          </View>
          <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            Video {index + 1}
          </Text>
        </View>
        <Pressable
          onPress={() => {
            Haptics.selectionAsync();
            onRemove(item.id);
          }}
          hitSlop={8}
        >
          <Trash2 size={16} color="#EF4444" strokeWidth={2} />
        </Pressable>
      </View>
      <VideoUploader
        onUploadComplete={(cdnUrl) => onChange(item.id, cdnUrl)}
        onError={(msg) => Alert.alert("Upload Failed", msg)}
      />
    </MotiView>
  );
}

// ── Main screen ────────────────────────────────────────────
export default function AddLecture() {
  const router = useRouter();

  const [selectedBatchId, setBatchId] = useState<string | null>(null);
  const [selectedBatchName, setBatchName] = useState<string | null>(null);
  const [selectedSubjectId, setSubjectId] = useState<string | null>(null);
  const [selectedSubjectName, setSubjectName] = useState<string | null>(null);

  const [topicMode, setTopicMode] = useState<TopicMode>(null);
  const [selectedTopicId, setTopicId] = useState<string | null>(null);
  const [selectedTopicName, setTopicName] = useState<string | null>(null);
  const [newTopicName, setNewTopicName] = useState("");
  const [topicOpen, setTopicOpen] = useState(false);
  const [batchOpen, setBatchOpen] = useState(false);
  const [subjectOpen, setSubjectOpen] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [titleFocused, setTitleF] = useState(false);
  const [descFocused, setDescF] = useState(false);

  const [pageReady, setPageReady] = useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setPageReady(true), 120);
    return () => clearTimeout(t);
  }, []);

  const { data: batches, isLoading: batchesLoading } = useProfessorBatches();
  const { data: batchDetail, isLoading: batchDetailLoading } =
    useProfessorBatchDetail(selectedBatchId ?? "");
  const { data: subjectDetail, isLoading: subjectDetailLoading } =
    useProfessorSubjectDetail(selectedSubjectId ?? "");

  const createTopic = useCreateTopic();
  const createLecture = useCreateLecture();
  const createContent = useCreateLectureContent();

  const addVideo = useCallback(() => {
    Haptics.selectionAsync();
    setVideos((p) => [...p, { id: Date.now().toString(), url: "" }]);
  }, []);

  const updateVideo = useCallback((id: string, url: string) => {
    setVideos((p) => p.map((v) => (v.id === id ? { ...v, url } : v)));
  }, []);

  const removeVideo = useCallback((id: string) => {
    setVideos((p) => p.filter((v) => v.id !== id));
  }, []);

  const handleSelectBatch = (b: { id: string; name: string }) => {
    setBatchId(b.id);
    setBatchName(b.name);
    setSubjectId(null);
    setSubjectName(null);
    setTopicMode(null);
    setTopicId(null);
    setTopicName(null);
    setNewTopicName("");
    setBatchOpen(false);
  };

  const handleSelectSubject = (s: { id: string; name: string }) => {
    setSubjectId(s.id);
    setSubjectName(s.name);
    setTopicMode(null);
    setTopicId(null);
    setTopicName(null);
    setNewTopicName("");
    setSubjectOpen(false);
  };

  const subjectList = batchDetail?.subjects ?? [];
  const topicList = subjectDetail?.topics ?? [];

  const topicReady =
    (topicMode === "existing" && !!selectedTopicId) ||
    (topicMode === "new" && newTopicName.trim().length > 0);
  const videosPending = videos.some((v) => !v.url);
  const canSubmit =
    topicReady &&
    title.trim().length > 0 &&
    !videosPending &&
    !createLecture.isPending &&
    !createTopic.isPending;
  const isSubmitting =
    createTopic.isPending || createLecture.isPending || createContent.isPending;

  const submitLabel = () => {
    if (!selectedSubjectId) return "Select a subject first";
    if (!topicReady) return "Select or create a topic";
    if (!title.trim()) return "Enter a lecture title";
    if (videosPending) return "Waiting for uploads...";
    if (topicMode === "new") return "Create topic & publish";
    return "Publish Lecture";
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      let finalTopicId = selectedTopicId!;
      if (topicMode === "new") {
        const t = await createTopic.mutateAsync({
          subjectId: selectedSubjectId!,
          input: { name: newTopicName.trim() },
        });
        finalTopicId = t.id;
      }
      const lecture = await createLecture.mutateAsync({
        topicId: finalTopicId,
        input: {
          title: title.trim(),
          description: description.trim() || undefined,
          isFree,
        },
      });
      for (const v of videos) {
        if (!v.url.trim()) continue;
        const payload: CreateLectureContentInput = {
          type: "video",
          url: v.url.trim(),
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
        `"${title.trim()}" added to ${topicLabel}${topicMode === "new" ? " (new topic created)" : ""}${videos.length > 0 ? ` with ${videos.length} video${videos.length > 1 ? "s" : ""}` : ""}.`,
        [
          {
            text: "Add Another",
            onPress: () => {
              setTitle("");
              setDescription("");
              setIsFree(false);
              setVideos([]);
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

  if (!pageReady) return <BootSkeleton />;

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
          <View className="px-5 pt-7 pb-16" style={{ gap: 22 }}>
            {/* Header */}
            <MotiView
              from={{ opacity: 0, translateY: -12 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 200 }}
              style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
            >
              <View className="w-11 h-11 rounded-[14px] bg-green-50 border border-green-200 items-center justify-center">
                <Sparkles size={22} color="#22C55E" strokeWidth={2} />
              </View>
              <View>
                <Text className="text-[22px] font-extrabold text-slate-900 tracking-tight">
                  Add Lecture
                </Text>
                <Text className="text-[13px] text-slate-400 font-medium mt-0.5">
                  {topicMode === "new" && newTopicName.trim()
                    ? `New topic: "${newTopicName.trim()}"`
                    : selectedTopicName
                      ? `Topic: ${selectedTopicName}`
                      : "Select subject → pick or create topic"}
                </Text>
              </View>
            </MotiView>

            {/* Location pickers */}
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
                backgroundColor: "#fff",
                borderRadius: 18,
                borderWidth: 1.5,
                borderColor: "#E8EAF0",
                padding: 16,
                gap: 10,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                Location
              </Text>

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

              <TopicPicker
                subjectId={selectedSubjectId}
                subjectDetailLoading={subjectDetailLoading}
                topicList={topicList}
                topicMode={topicMode}
                selectedTopicId={selectedTopicId}
                selectedTopicName={selectedTopicName}
                newTopicName={newTopicName}
                topicOpen={topicOpen}
                onSelectExisting={(t) => {
                  setTopicMode("existing");
                  setTopicId(t.id);
                  setTopicName(t.name);
                  setNewTopicName("");
                  setTopicOpen(false);
                }}
                onStartNew={() => {
                  setTopicMode("new");
                  setTopicId(null);
                  setTopicName(null);
                  setTopicOpen(false);
                }}
                onCancelNew={() => {
                  setTopicMode(null);
                  setNewTopicName("");
                }}
                onNewTopicNameChange={setNewTopicName}
                onToggleOpen={() => {
                  setTopicOpen((o) => !o);
                  setBatchOpen(false);
                  setSubjectOpen(false);
                }}
              />
            </MotiView>

            {/* Lecture details */}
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
                backgroundColor: "#fff",
                borderRadius: 18,
                borderWidth: 1.5,
                borderColor: "#E8EAF0",
                padding: 16,
                gap: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Lecture Details
              </Text>

              <View>
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Title *
                </Text>
                <MotiView
                  animate={{
                    borderColor: titleFocused ? "#22C55E" : "#E8EAF0",
                  }}
                  transition={{ type: "timing", duration: 180 }}
                  style={{
                    borderRadius: 14,
                    borderWidth: 1.5,
                    overflow: "hidden",
                  }}
                >
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    onFocus={() => setTitleF(true)}
                    onBlur={() => setTitleF(false)}
                    placeholder="e.g. Muscles of the Upper Limb"
                    placeholderTextColor="#CBD5E1"
                    style={{
                      backgroundColor: "#fff",
                      paddingHorizontal: 14,
                      height: 52,
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#0F172A",
                    }}
                  />
                </MotiView>
              </View>

              <View>
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  Description
                </Text>
                <MotiView
                  animate={{ borderColor: descFocused ? "#22C55E" : "#E8EAF0" }}
                  transition={{ type: "timing", duration: 180 }}
                  style={{
                    borderRadius: 14,
                    borderWidth: 1.5,
                    overflow: "hidden",
                  }}
                >
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    onFocus={() => setDescF(true)}
                    onBlur={() => setDescF(false)}
                    placeholder="Brief overview of this lecture..."
                    placeholderTextColor="#CBD5E1"
                    multiline
                    style={{
                      backgroundColor: "#fff",
                      paddingHorizontal: 14,
                      paddingVertical: 12,
                      height: 88,
                      fontSize: 14,
                      fontWeight: "500",
                      color: "#0F172A",
                      textAlignVertical: "top",
                    }}
                  />
                </MotiView>
              </View>

              {/* Free preview toggle */}
              <MotiView
                animate={{
                  backgroundColor: isFree ? "#F0FDF4" : "#F8FAFC",
                  borderColor: isFree ? "#86EFAC" : "#E8EAF0",
                }}
                transition={{ type: "timing", duration: 200 }}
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
                <View style={{ gap: 2 }}>
                  <Text className="text-[14px] font-bold text-slate-900">
                    Free Preview
                  </Text>
                  <Text className="text-[12px] text-slate-400 font-medium">
                    Visible without paid enrollment
                  </Text>
                </View>
                <Switch
                  value={isFree}
                  onValueChange={(v) => {
                    setIsFree(v);
                    Haptics.selectionAsync();
                  }}
                  trackColor={{ false: "#E2E8F0", true: "#22C55E" }}
                  thumbColor="#fff"
                />
              </MotiView>
            </MotiView>

            {/* Videos */}
            <MotiView
              from={{ opacity: 0, translateY: 14 }}
              animate={{ opacity: 1, translateY: 0 }}
              transition={{
                type: "spring",
                damping: 22,
                stiffness: 200,
                delay: 180,
              }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <Text className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  Videos ({videos.length})
                </Text>
                <Pressable
                  onPress={addVideo}
                  className="flex-row items-center gap-1 bg-green-50 border border-green-200 px-3 py-1.5 rounded-[10px] active:opacity-75"
                >
                  <Plus size={13} color="#22C55E" strokeWidth={2.5} />
                  <Text className="text-[12px] font-bold text-green-600">
                    Add Video
                  </Text>
                </Pressable>
              </View>

              {videos.length === 0 ? (
                <MotiView
                  from={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ type: "spring", damping: 20, stiffness: 220 }}
                  style={{
                    backgroundColor: "#fff",
                    borderRadius: 16,
                    borderWidth: 1.5,
                    borderStyle: "dashed",
                    borderColor: "#E8EAF0",
                    padding: 36,
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <View className="w-14 h-14 rounded-2xl bg-green-50 border border-green-200 items-center justify-center mb-1">
                    <FileVideo size={24} color="#22C55E" strokeWidth={1.5} />
                  </View>
                  <Text className="text-[14px] font-bold text-slate-900 text-center">
                    No videos yet
                  </Text>
                  <Text className="text-[12px] text-slate-400 text-center leading-[18px]">
                    Tap "Add Video" to attach one or more videos to this lecture
                  </Text>
                </MotiView>
              ) : (
                <AnimatePresence>
                  {videos.map((v, i) => (
                    <VideoContentRow
                      key={v.id}
                      item={v}
                      index={i}
                      onChange={updateVideo}
                      onRemove={removeVideo}
                    />
                  ))}
                </AnimatePresence>
              )}

              {/* Upload pending warning */}
              <AnimatePresence>
                {videosPending && videos.length > 0 && (
                  <MotiView
                    from={{ opacity: 0, translateY: -4 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    exit={{ opacity: 0, translateY: -4 }}
                    transition={{ type: "timing", duration: 200 }}
                    style={{
                      backgroundColor: "#FFFBEB",
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#FDE68A",
                      paddingHorizontal: 14,
                      paddingVertical: 10,
                      marginTop: 8,
                    }}
                  >
                    <Text className="text-[12px] text-amber-500 font-semibold">
                      Waiting for video uploads to complete before publishing.
                    </Text>
                  </MotiView>
                )}
              </AnimatePresence>
            </MotiView>

            {/* New topic banner */}
            <AnimatePresence>
              {topicMode === "new" && newTopicName.trim() && (
                <MotiView
                  from={{ opacity: 0, translateY: 8 }}
                  animate={{ opacity: 1, translateY: 0 }}
                  exit={{ opacity: 0, translateY: 8 }}
                  transition={{ type: "timing", duration: 240 }}
                  style={{
                    backgroundColor: "#F5F3FF",
                    borderRadius: 14,
                    borderWidth: 1.5,
                    borderColor: "#DDD6FE",
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                  }}
                >
                  <PenLine size={16} color="#8B5CF6" strokeWidth={2} />
                  <Text className="flex-1 text-[13px] text-violet-600 font-semibold">
                    Will create topic "{newTopicName.trim()}" under{" "}
                    {selectedSubjectName}
                  </Text>
                </MotiView>
              )}
            </AnimatePresence>

            {/* Submit */}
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
                    backgroundColor: canSubmit ? "#22C55E" : "#F1F5F9",
                    scale: isSubmitting ? 0.97 : 1,
                  }}
                  transition={{ type: "spring", damping: 16, stiffness: 200 }}
                  style={{
                    height: 56,
                    borderRadius: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    shadowColor: "#22C55E",
                    shadowOffset: { width: 0, height: 8 },
                    shadowOpacity: canSubmit ? 0.28 : 0,
                    shadowRadius: 16,
                    elevation: canSubmit ? 6 : 0,
                  }}
                >
                  {isSubmitting ? (
                    <View className="flex-row items-center gap-2.5">
                      <ActivityIndicator color="#fff" />
                      <Text className="text-white text-[14px] font-bold">
                        {createTopic.isPending
                          ? "Creating topic..."
                          : createLecture.isPending
                            ? "Creating lecture..."
                            : "Uploading content..."}
                      </Text>
                    </View>
                  ) : (
                    <Text
                      style={{
                        color: canSubmit ? "#fff" : "#CBD5E1",
                        fontSize: 15,
                        fontWeight: "800",
                        letterSpacing: 0.2,
                      }}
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
