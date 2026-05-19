// ============================================================
// app/(professor)/add-class.tsx
// NativeWind v4 + Moti animations
// 4-tab: Batch | Subject | Topic | Student — all green theme
// ============================================================

import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Modal,
  FlatList,
  Switch,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MotiView, AnimatePresence } from "moti";
import * as Haptics from "expo-haptics";
import Toast from "react-native-toast-message";
import {
  BookOpen,
  UserPlus,
  Check,
  GraduationCap,
  CreditCard,
  Ban,
  ChevronDown,
  Eye,
  EyeOff,
  BookMarked,
  Layers,
} from "lucide-react-native";
import {
  useCreateStudent,
  useCreateSubject,
  useCreateTopic,
  useProfessorBatches,
  useProfessorBatchDetail,
  useCreateBatch,
} from "@/hooks/useProfQuery";

// ── Design tokens (single green theme) ────────────────────────
const G = {
  ring: "#22C55E",
  border: "#86EFAC",
  faint: "#F0FDF4",
  btnBg: "#22C55E",
  selectedBg: "#F0FDF4",
} as const;

// ─────────────────────────────────────────────────────────────
// FieldLabel
// ─────────────────────────────────────────────────────────────
function FieldLabel({ text }: { text: string }) {
  return (
    <Text className="text-[11px] font-bold uppercase tracking-widest mb-2.5 text-slate-400">
      {text}
    </Text>
  );
}

// ─────────────────────────────────────────────────────────────
// StyledInput
// ─────────────────────────────────────────────────────────────
function StyledInput({
  value,
  onChangeText,
  placeholder,
  focused,
  onFocus,
  onBlur,
  hasValue,
  keyboardType,
  autoCapitalize,
  secureTextEntry,
  rightElement,
  multiline,
  numberOfLines,
}: {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  focused: boolean;
  onFocus: () => void;
  onBlur: () => void;
  hasValue?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  secureTextEntry?: boolean;
  rightElement?: React.ReactNode;
  multiline?: boolean;
  numberOfLines?: number;
}) {
  const borderColor = focused ? G.ring : hasValue ? G.border : "#E8EAF0";

  return (
    <MotiView
      animate={{ borderColor }}
      transition={{ type: "timing", duration: 200 }}
      style={{
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: "hidden",
        flexDirection: "row",
        alignItems: multiline ? "flex-start" : "center",
        backgroundColor: "#fff",
      }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor="#CBD5E1"
        keyboardType={keyboardType ?? "default"}
        autoCapitalize={autoCapitalize ?? "sentences"}
        secureTextEntry={secureTextEntry}
        multiline={multiline}
        numberOfLines={numberOfLines}
        style={{
          flex: 1,
          paddingHorizontal: 16,
          paddingTop: multiline ? 14 : 0,
          paddingBottom: multiline ? 14 : 0,
          height: multiline ? undefined : 54,
          minHeight: multiline ? 80 : undefined,
          fontSize: 15,
          fontWeight: "500",
          color: "#0F172A",
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
      {rightElement && (
        <View className={`pr-3.5 ${multiline ? "pt-3.5" : ""}`}>
          {rightElement}
        </View>
      )}
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// BottomSheetPicker
// ─────────────────────────────────────────────────────────────
function BottomSheetPicker<T extends { id: string; name: string }>({
  items,
  selectedId,
  onSelect,
  loading,
  placeholder,
  title,
  renderSubtitle,
  disabled,
}: {
  items: T[];
  selectedId: string;
  onSelect: (item: T) => void;
  loading: boolean;
  placeholder: string;
  title: string;
  renderSubtitle?: (item: T) => string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = items.find((b) => b.id === selectedId);

  return (
    <>
      <Pressable
        onPress={() => {
          if (!loading && items.length > 0 && !disabled) {
            Haptics.selectionAsync();
            setOpen(true);
          }
        }}
        disabled={disabled}
      >
        <MotiView
          animate={{
            borderColor: selectedId ? G.border : "#E8EAF0",
            opacity: disabled ? 0.45 : 1,
          }}
          transition={{ type: "timing", duration: 200 }}
          style={{
            borderRadius: 16,
            borderWidth: 1.5,
            backgroundColor: "#fff",
            height: 54,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={G.ring} />
          ) : (
            <>
              <Text
                className={`text-[15px] font-medium flex-1 ${selected ? "text-slate-900" : "text-slate-300"}`}
                numberOfLines={1}
              >
                {selected ? selected.name : placeholder}
              </Text>
              <ChevronDown size={18} color="#94A3B8" strokeWidth={2} />
            </>
          )}
        </MotiView>
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          className="flex-1"
          style={{ backgroundColor: "rgba(0,0,0,0.35)" }}
          onPress={() => setOpen(false)}
        >
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: "#fff",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 20,
              paddingBottom: 36,
              maxHeight: "60%",
            }}
          >
            <View className="w-9 h-1 rounded-full bg-slate-200 self-center mb-4" />
            <Text className="text-[13px] font-bold text-slate-400 uppercase tracking-widest mb-4 px-5">
              {title}
            </Text>
            <FlatList
              data={items}
              keyExtractor={(b) => b.id}
              renderItem={({ item, index }) => {
                const isSel = item.id === selectedId;
                const sub = renderSubtitle?.(item);
                return (
                  <MotiView
                    from={{ opacity: 0, translateY: 6 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "timing",
                      duration: 200,
                      delay: index * 40,
                    }}
                  >
                    <Pressable
                      onPress={() => {
                        Haptics.selectionAsync();
                        onSelect(item);
                        setOpen(false);
                      }}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingHorizontal: 20,
                        paddingVertical: 16,
                        backgroundColor: isSel ? G.selectedBg : "#fff",
                      }}
                    >
                      <View className="flex-1">
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: isSel ? "700" : "500",
                            color: isSel ? G.ring : "#0F172A",
                          }}
                        >
                          {item.name}
                        </Text>
                        {sub && (
                          <Text className="text-[12px] text-slate-400 mt-0.5">
                            {sub}
                          </Text>
                        )}
                      </View>
                      {isSel && (
                        <Check size={18} color={G.ring} strokeWidth={2.5} />
                      )}
                    </Pressable>
                  </MotiView>
                );
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// SaveButton
// ─────────────────────────────────────────────────────────────
function SaveButton({
  onPress,
  disabled,
  saving,
  saved,
  idleLabel,
  savedLabel,
  icon,
}: {
  onPress: () => void;
  disabled: boolean;
  saving: boolean;
  saved: boolean;
  idleLabel: string;
  savedLabel: string;
  icon: React.ReactNode;
}) {
  const active = !disabled && !saving;

  return (
    <Pressable onPress={onPress} disabled={disabled || saving}>
      <MotiView
        animate={{
          backgroundColor: active || saved ? G.btnBg : "#F1F5F9",
          scale: saving ? 0.97 : 1,
        }}
        transition={{ type: "spring", damping: 16, stiffness: 200 }}
        style={{
          height: 56,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          shadowColor: G.btnBg,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: active ? 0.28 : 0,
          shadowRadius: 16,
          elevation: active ? 6 : 0,
        }}
      >
        <AnimatePresence>
          {saving ? (
            <MotiView
              key="s"
              from={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", damping: 18, stiffness: 220 }}
            >
              <ActivityIndicator color="#fff" />
            </MotiView>
          ) : saved ? (
            <MotiView
              key="ok"
              from={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", damping: 14, stiffness: 220 }}
              className="flex-row items-center gap-2"
            >
              <Check size={18} color="#fff" strokeWidth={3} />
              <Text className="text-white text-[15px] font-extrabold">
                {savedLabel}
              </Text>
            </MotiView>
          ) : (
            <MotiView
              key="i"
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "timing", duration: 160 }}
              className="flex-row items-center gap-2"
            >
              {icon}
              <Text
                style={{
                  color: active ? "#fff" : "#CBD5E1",
                  fontSize: 15,
                  fontWeight: "800",
                }}
              >
                {idleLabel}
              </Text>
            </MotiView>
          )}
        </AnimatePresence>
      </MotiView>
    </Pressable>
  );
}

// ─────────────────────────────────────────────────────────────
// IllustrationCard
// ─────────────────────────────────────────────────────────────
function IllustrationCard({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: any;
  title: string;
  subtitle: string;
}) {
  return (
    <MotiView
      from={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: "spring", damping: 18, stiffness: 180, delay: 60 }}
      style={{
        backgroundColor: G.faint,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: G.border,
        padding: 20,
        alignItems: "center",
        gap: 8,
      }}
    >
      <View
        style={{
          width: 56,
          height: 56,
          borderRadius: 16,
          backgroundColor: G.btnBg,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 4,
          shadowColor: G.btnBg,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.28,
          shadowRadius: 10,
          elevation: 5,
        }}
      >
        <Icon size={26} color="#fff" strokeWidth={2} />
      </View>
      <Text className="text-[15px] font-bold text-slate-900 text-center">
        {title}
      </Text>
      <Text className="text-[13px] text-slate-400 text-center leading-[18px]">
        {subtitle}
      </Text>
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// Animated entry wrapper — DRY helper
// ─────────────────────────────────────────────────────────────
function FadeUp({
  delay = 0,
  children,
}: {
  delay?: number;
  children: React.ReactNode;
}) {
  return (
    <MotiView
      from={{ opacity: 0, translateY: 14 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "spring", damping: 20, stiffness: 200, delay }}
    >
      {children}
    </MotiView>
  );
}

// ─────────────────────────────────────────────────────────────
// AddBatchForm
// ─────────────────────────────────────────────────────────────
function AddBatchForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [nameFocused, setNameF] = useState(false);
  const [descFocused, setDescF] = useState(false);
  const [saved, setSaved] = useState(false);

  const { mutate: createBatch, isPending: saving } = useCreateBatch();

  const canSave = !!name.trim() && !saving;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createBatch(
      {
        name: name.trim(),
        ...(description.trim() && { description: description.trim() }),
      },
      {
        onSuccess: () => {
          setSaved(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Toast.show({
            type: "success",
            text1: "Batch Created",
            text2: `"${name.trim()}" is now ${isActive ? "active" : "inactive"}.`,
          });
          setTimeout(() => {
            setSaved(false);
            setName("");
            setDescription("");
            setIsActive(true);
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View className="gap-5">
      <IllustrationCard
        icon={Layers}
        title={name.trim() ? `New Batch — ${name.trim()}` : "Create a Batch"}
        subtitle="A batch groups students and subjects together. Add subjects and enroll students after creating it."
      />

      <FadeUp delay={100}>
        <FieldLabel text="Batch Name" />
        <StyledInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. MBBS 2025 Batch A"
          focused={nameFocused}
          onFocus={() => setNameF(true)}
          onBlur={() => setNameF(false)}
          hasValue={!!name}
        />
      </FadeUp>

      <FadeUp delay={150}>
        <FieldLabel text="Description (optional)" />
        <StyledInput
          value={description}
          onChangeText={setDescription}
          placeholder="Brief notes about this batch…"
          focused={descFocused}
          onFocus={() => setDescF(true)}
          onBlur={() => setDescF(false)}
          hasValue={!!description}
          multiline
          numberOfLines={3}
        />
      </FadeUp>

      {/* Active toggle */}
      <FadeUp delay={195}>
        <MotiView
          animate={{
            borderColor: isActive ? G.border : "#E8EAF0",
          }}
          transition={{ type: "timing", duration: 220 }}
          style={{
            backgroundColor: "#fff",
            borderRadius: 16,
            borderWidth: 1.5,
            paddingHorizontal: 16,
            paddingVertical: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View className="gap-0.5">
            <Text className="text-[15px] font-semibold text-slate-900">
              Active Batch
            </Text>
            <Text className="text-[12px] text-slate-400">
              {isActive
                ? "Students can be enrolled immediately"
                : "Batch is inactive — no enrollments yet"}
            </Text>
          </View>
          <Switch
            value={isActive}
            onValueChange={(v) => {
              setIsActive(v);
              Haptics.selectionAsync();
            }}
            trackColor={{ false: "#E2E8F0", true: "#86EFAC" }}
            thumbColor={isActive ? G.ring : "#CBD5E1"}
            ios_backgroundColor="#E2E8F0"
          />
        </MotiView>
      </FadeUp>

      {/* Status pill */}
      <MotiView
        from={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ type: "timing", duration: 300, delay: 220 }}
        className="flex-row items-center gap-2"
      >
        <MotiView
          animate={{
            backgroundColor: isActive ? G.faint : "#F8FAFC",
            borderColor: isActive ? G.border : "#E2E8F0",
          }}
          transition={{ type: "timing", duration: 220 }}
          style={{
            borderWidth: 1,
            borderRadius: 20,
            paddingHorizontal: 12,
            paddingVertical: 5,
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
          }}
        >
          <MotiView
            animate={{ backgroundColor: isActive ? G.ring : "#CBD5E1" }}
            transition={{ type: "timing", duration: 220 }}
            className="w-[7px] h-[7px] rounded-full"
          />
          <Text
            style={{
              fontSize: 12,
              fontWeight: "700",
              color: isActive ? G.ring : "#94A3B8",
            }}
          >
            {isActive ? "Active" : "Inactive"}
          </Text>
        </MotiView>
        <Text className="text-[12px] text-slate-400">
          — how the batch will appear to students
        </Text>
      </MotiView>

      <FadeUp delay={245}>
        <SaveButton
          onPress={handleSave}
          disabled={!canSave}
          saving={saving}
          saved={saved}
          idleLabel="Create Batch"
          savedLabel="Batch Created!"
          icon={
            <Layers
              size={18}
              color={canSave ? "#fff" : "#CBD5E1"}
              strokeWidth={2.5}
            />
          }
        />
      </FadeUp>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// AddSubjectForm
// ─────────────────────────────────────────────────────────────
function AddSubjectForm() {
  const [name, setName] = useState("");
  const [description, setDesc] = useState("");
  const [selectedBatchId, setBatchId] = useState("");
  const [nameFocused, setNameF] = useState(false);
  const [descFocused, setDescF] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } =
    useProfessorBatches();
  const { mutate: createSubject, isPending: saving } = useCreateSubject();

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);
  const canSave = !!name.trim() && !!selectedBatchId && !saving;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createSubject(
      {
        batchId: selectedBatchId,
        input: {
          name: name.trim(),
          ...(description.trim() && { description: description.trim() }),
        },
      },
      {
        onSuccess: () => {
          setSaved(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Toast.show({
            type: "success",
            text1: "Subject Created",
            text2: `"${name}" added to ${selectedBatch?.name}`,
          });
          setTimeout(() => {
            setSaved(false);
            setName("");
            setDesc("");
            setBatchId("");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View className="gap-5">
      <IllustrationCard
        icon={BookOpen}
        title={
          selectedBatch ? `New Subject — ${selectedBatch.name}` : "New Subject"
        }
        subtitle={
          selectedBatch
            ? `Adding to ${selectedBatch.name} · ${selectedBatch._count.subjects} subjects so far`
            : "Select a batch first, then name your subject."
        }
      />

      <FadeUp delay={100}>
        <FieldLabel text="Add to Batch" />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setBatchId(b.id)}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text className="text-[12px] text-red-500 mt-2 ml-1">
            No batches found. Create a batch first.
          </Text>
        )}
      </FadeUp>

      <FadeUp delay={160}>
        <FieldLabel text="Subject Name" />
        <StyledInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Human Anatomy"
          focused={nameFocused}
          onFocus={() => setNameF(true)}
          onBlur={() => setNameF(false)}
          hasValue={!!name}
        />
      </FadeUp>

      <FadeUp delay={200}>
        <FieldLabel text="Description (optional)" />
        <StyledInput
          value={description}
          onChangeText={setDesc}
          placeholder="Brief description of this subject"
          focused={descFocused}
          onFocus={() => setDescF(true)}
          onBlur={() => setDescF(false)}
          hasValue={!!description}
        />
      </FadeUp>

      <FadeUp delay={240}>
        <SaveButton
          onPress={handleSave}
          disabled={!canSave}
          saving={saving}
          saved={saved}
          idleLabel="Add Subject"
          savedLabel="Subject Created!"
          icon={
            <BookOpen
              size={18}
              color={canSave ? "#fff" : "#CBD5E1"}
              strokeWidth={2.5}
            />
          }
        />
      </FadeUp>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// AddTopicForm  — now green (same as all other tabs)
// ─────────────────────────────────────────────────────────────
function AddTopicForm() {
  const [selectedBatchId, setBatchId] = useState("");
  const [selectedSubjectId, setSubjectId] = useState("");
  const [name, setName] = useState("");
  const [description, setDesc] = useState("");
  const [nameFocused, setNameF] = useState(false);
  const [descFocused, setDescF] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } =
    useProfessorBatches();
  const { data: batchDetail, isLoading: batchDetailLoading } =
    useProfessorBatchDetail(selectedBatchId);
  const { mutate: createTopic, isPending: saving } = useCreateTopic();

  const subjects = batchDetail?.subjects ?? [];
  const selectedBatch = batches.find((b) => b.id === selectedBatchId);
  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);
  const canSave = !!name.trim() && !!selectedSubjectId && !saving;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createTopic(
      {
        subjectId: selectedSubjectId,
        input: {
          name: name.trim(),
          ...(description.trim() && { description: description.trim() }),
        },
      },
      {
        onSuccess: () => {
          setSaved(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Toast.show({
            type: "success",
            text1: "Topic Created",
            text2: `"${name}" added to ${selectedSubject?.name}`,
          });
          setTimeout(() => {
            setSaved(false);
            setName("");
            setDesc("");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View className="gap-5">
      <IllustrationCard
        icon={BookMarked}
        title={
          selectedSubject ? `New Topic — ${selectedSubject.name}` : "New Topic"
        }
        subtitle={
          selectedSubject
            ? `Adding to ${selectedSubject.name} · ${selectedSubject._count.topics} topics so far`
            : "Pick a batch → subject, then name your topic."
        }
      />

      <FadeUp delay={100}>
        <FieldLabel text="Batch" />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => {
            setBatchId(b.id);
            setSubjectId("");
          }}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text className="text-[12px] text-red-500 mt-2 ml-1">
            No batches found. Create a batch first.
          </Text>
        )}
      </FadeUp>

      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: selectedBatchId ? 1 : 0.4, translateY: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 200, delay: 140 }}
      >
        <FieldLabel text="Subject" />
        <BottomSheetPicker
          items={subjects}
          selectedId={selectedSubjectId}
          onSelect={(s) => setSubjectId(s.id)}
          loading={batchDetailLoading}
          placeholder={
            selectedBatchId ? "Select a subject…" : "Select a batch first"
          }
          title="Select Subject"
          disabled={!selectedBatchId}
          renderSubtitle={(s) => `${s._count.topics} topics`}
        />
      </MotiView>

      <FadeUp delay={180}>
        <FieldLabel text="Topic Name" />
        <StyledInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Upper Limb Anatomy"
          focused={nameFocused}
          onFocus={() => setNameF(true)}
          onBlur={() => setNameF(false)}
          hasValue={!!name}
        />
      </FadeUp>

      <FadeUp delay={215}>
        <FieldLabel text="Description (optional)" />
        <StyledInput
          value={description}
          onChangeText={setDesc}
          placeholder="What will students learn in this topic?"
          focused={descFocused}
          onFocus={() => setDescF(true)}
          onBlur={() => setDescF(false)}
          hasValue={!!description}
        />
      </FadeUp>

      <FadeUp delay={250}>
        <SaveButton
          onPress={handleSave}
          disabled={!canSave}
          saving={saving}
          saved={saved}
          idleLabel="Add Topic"
          savedLabel="Topic Created!"
          icon={
            <BookMarked
              size={18}
              color={canSave ? "#fff" : "#CBD5E1"}
              strokeWidth={2.5}
            />
          }
        />
      </FadeUp>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// AddStudentForm
// ─────────────────────────────────────────────────────────────
type PayStatus = "paid" | "unpaid";

function AddStudentForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPass] = useState(false);
  const [payStatus, setPayStatus] = useState<PayStatus>("paid");
  const [selectedBatchId, setBatchId] = useState("");
  const [nameFocused, setNameF] = useState(false);
  const [emailFocused, setEmailF] = useState(false);
  const [passwordFocused, setPassF] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } =
    useProfessorBatches();
  const { mutate: createStudent, isPending: saving } = useCreateStudent();

  const canSave =
    !!fullName.trim() &&
    !!email.trim() &&
    !!password &&
    !!selectedBatchId &&
    !saving;

  const handleSave = () => {
    if (!canSave) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    createStudent(
      {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
        batchId: selectedBatchId,
        paymentStatus: payStatus,
      },
      {
        onSuccess: () => {
          setSaved(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          Toast.show({
            type: "success",
            text1: "Student Added",
            text2: `Credentials sent to ${email.trim().toLowerCase()}`,
          });
          setTimeout(() => {
            setSaved(false);
            setFullName("");
            setEmail("");
            setPassword("");
            setBatchId("");
            setPayStatus("paid");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View className="gap-5">
      <FadeUp delay={60}>
        <FieldLabel text="Enroll in Batch" />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setBatchId(b.id)}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text className="text-[12px] text-red-500 mt-2 ml-1">
            No batches found. Create a batch first.
          </Text>
        )}
      </FadeUp>

      <FadeUp delay={110}>
        <FieldLabel text="Full Name" />
        <StyledInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="e.g. Dr. Ahmed Khan"
          focused={nameFocused}
          onFocus={() => setNameF(true)}
          onBlur={() => setNameF(false)}
          hasValue={!!fullName}
        />
      </FadeUp>

      <FadeUp delay={150}>
        <FieldLabel text="Email Address" />
        <StyledInput
          value={email}
          onChangeText={setEmail}
          placeholder="student@university.edu"
          focused={emailFocused}
          onFocus={() => setEmailF(true)}
          onBlur={() => setEmailF(false)}
          hasValue={!!email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </FadeUp>

      <FadeUp delay={190}>
        <FieldLabel text="Temporary Password" />
        <StyledInput
          value={password}
          onChangeText={setPassword}
          placeholder="Min 8 characters"
          focused={passwordFocused}
          onFocus={() => setPassF(true)}
          onBlur={() => setPassF(false)}
          hasValue={!!password}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          rightElement={
            <Pressable onPress={() => setShowPass((v) => !v)}>
              {showPassword ? (
                <EyeOff size={18} color="#94A3B8" strokeWidth={2} />
              ) : (
                <Eye size={18} color="#94A3B8" strokeWidth={2} />
              )}
            </Pressable>
          }
        />
        <Text className="text-[11px] text-slate-400 mt-1.5 ml-1">
          Student will receive credentials via email
        </Text>
      </FadeUp>

      <FadeUp delay={225}>
        <FieldLabel text="Payment Status" />
        <View className="flex-row gap-3">
          {(["paid", "unpaid"] as PayStatus[]).map((status) => {
            const sel = payStatus === status;
            const isPaid = status === "paid";
            const activeBg = isPaid ? "#22C55E" : "#EF4444";
            return (
              <Pressable
                key={status}
                onPress={() => {
                  setPayStatus(status);
                  Haptics.selectionAsync();
                }}
                className="flex-1"
              >
                <MotiView
                  animate={{
                    backgroundColor: sel ? activeBg : "#fff",
                    borderColor: sel ? activeBg : "#E8EAF0",
                    scale: sel ? 1.03 : 1,
                  }}
                  transition={{ type: "spring", damping: 16, stiffness: 220 }}
                  style={{
                    borderWidth: 1.5,
                    borderRadius: 16,
                    paddingVertical: 16,
                    alignItems: "center",
                    gap: 8,
                    shadowColor: sel ? activeBg : "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: sel ? 0.22 : 0.04,
                    shadowRadius: 8,
                    elevation: sel ? 4 : 1,
                  }}
                >
                  {isPaid ? (
                    <CreditCard
                      size={22}
                      color={sel ? "#fff" : "#94A3B8"}
                      strokeWidth={2}
                    />
                  ) : (
                    <Ban
                      size={22}
                      color={sel ? "#fff" : "#94A3B8"}
                      strokeWidth={2}
                    />
                  )}
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: sel ? "#fff" : "#64748B",
                      textTransform: "capitalize",
                    }}
                  >
                    {status}
                  </Text>
                </MotiView>
              </Pressable>
            );
          })}
        </View>
      </FadeUp>

      <FadeUp delay={260}>
        <SaveButton
          onPress={handleSave}
          disabled={!canSave}
          saving={saving}
          saved={saved}
          idleLabel="Add Student"
          savedLabel="Student Added!"
          icon={
            <UserPlus
              size={18}
              color={canSave ? "#fff" : "#CBD5E1"}
              strokeWidth={2.5}
            />
          }
        />
      </FadeUp>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Screen — 4-tab layout
// ─────────────────────────────────────────────────────────────
type Tab = "batch" | "subject" | "topic" | "student";

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: "batch", label: "Batch", icon: Layers },
  { id: "subject", label: "Subject", icon: BookOpen },
  { id: "topic", label: "Topic", icon: BookMarked },
  { id: "student", label: "Student", icon: UserPlus },
];

export default function AddClass() {
  const [activeTab, setActiveTab] = useState<Tab>("batch");

  return (
    <SafeAreaView className="flex-1 bg-[#F7F8FC]">
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View className="px-5 pt-7 pb-40">
          {/* ── Header ─────────────────────────────────────── */}
          <MotiView
            from={{ opacity: 0, translateY: -14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
            className="flex-row items-center gap-3 mb-7"
          >
            <View
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                borderWidth: 1,
                backgroundColor: G.faint,
                borderColor: G.border,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap size={22} color={G.ring} strokeWidth={2} />
            </View>
            <View>
              <Text className="text-[22px] font-extrabold text-slate-900 tracking-tight">
                Add New
              </Text>
              <Text className="text-[13px] text-slate-400 font-medium mt-0.5">
                Batch, subject, topic, or student
              </Text>
            </View>
          </MotiView>

          {/* ── Tab switcher ─────────────────────────────── */}
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{
              type: "spring",
              damping: 20,
              stiffness: 200,
              delay: 40,
            }}
            className="flex-row gap-1 p-1 bg-slate-100 rounded-[18px] mb-7"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              const TabIcon = tab.icon;
              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    if (tab.id !== activeTab) {
                      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                      setActiveTab(tab.id);
                    }
                  }}
                  className="flex-1"
                >
                  <MotiView
                    animate={{
                      backgroundColor: active ? G.btnBg : "#fff",
                      scale: active ? 1 : 0.97,
                    }}
                    transition={{ type: "spring", damping: 20, stiffness: 260 }}
                    style={{
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 3,
                      paddingVertical: 10,
                      borderRadius: 14,
                      shadowColor: active ? G.btnBg : "#000",
                      shadowOffset: { width: 0, height: active ? 3 : 1 },
                      shadowOpacity: active ? 0.2 : 0.04,
                      shadowRadius: active ? 6 : 2,
                      elevation: active ? 4 : 1,
                    }}
                  >
                    <TabIcon
                      size={17}
                      color={active ? "#fff" : "#64748B"}
                      strokeWidth={active ? 2.5 : 2}
                    />
                    <Text
                      style={{
                        fontSize: 10,
                        fontWeight: active ? "700" : "600",
                        color: active ? "#fff" : "#64748B",
                        letterSpacing: 0.1,
                      }}
                    >
                      {tab.label}
                    </Text>
                  </MotiView>
                </Pressable>
              );
            })}
          </MotiView>

          {/* ── Form — key forces remount + entry animation ── */}
          <MotiView
            key={activeTab}
            from={{
              opacity: 0,
              translateX:
                activeTab === "batch"
                  ? -24
                  : activeTab === "subject"
                    ? -12
                    : activeTab === "topic"
                      ? 12
                      : 24,
            }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 200 }}
          >
            {activeTab === "batch" ? (
              <AddBatchForm />
            ) : activeTab === "subject" ? (
              <AddSubjectForm />
            ) : activeTab === "topic" ? (
              <AddTopicForm />
            ) : (
              <AddStudentForm />
            )}
          </MotiView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
