// ============================================================
// app/(professor)/add-class.tsx
//
// 3-tab screen: Subject | Topic | Student
//
// Theme:
//   - Subject tab → green accent throughout
//   - Topic tab   → violet accent throughout (fully consistent)
//   - Student tab → green accent throughout
//
// All forms share identical structure and Moti animation patterns.
// BottomSheetPicker is a single generic component.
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
} from "lucide-react-native";

import type { BatchListItem } from "@/type/professor.type";
import {
  useCreateStudent,
  useCreateSubject,
  useCreateTopic,
  useProfessorBatches,
  useProfessorBatchDetail,
} from "@/hooks/useProfQuery";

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
  inputBorder: "#E8EAF0",
  textPrimary: "#0F172A",
  textSecondary: "#64748B",
  disabledBg: "#F1F5F9",
  disabledText: "#CBD5E1",
  red: "#EF4444",
  redFaint: "#FEF2F2",
  violet: "#8B5CF6",
  violetFaint: "#F5F3FF",
  violetBorder: "#DDD6FE",
  shimmer: "#EEF0F5",
};

// ── Skeleton ────────────────────────────────────────────────
function SkeletonBox({
  width,
  height,
  borderRadius = 8,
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
      transition={{ type: "timing", duration: 700, loop: true, delay }}
      style={{
        width: width as any,
        height,
        borderRadius,
        backgroundColor: C.shimmer,
      }}
    />
  );
}

// ── Field label ─────────────────────────────────────────────
function FieldLabel({
  text,
  accent,
}: {
  text: string;
  accent?: string;
}) {
  return (
    <Text
      style={{
        fontSize: 11,
        fontWeight: "700",
        color: accent ?? C.label,
        textTransform: "uppercase",
        letterSpacing: 1.2,
        marginBottom: 10,
      }}
    >
      {text}
    </Text>
  );
}

// ── Styled input ────────────────────────────────────────────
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
  accentColor,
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
  accentColor?: string;
}) {
  const accent = accentColor ?? C.green;
  const borderColor = focused
    ? accent
    : hasValue
      ? accentColor === C.violet
        ? C.violetBorder
        : C.greenBorder
      : C.inputBorder;

  return (
    <MotiView
      animate={{ borderColor }}
      transition={{ type: "timing", duration: 200 }}
      style={{
        borderRadius: 16,
        borderWidth: 1.5,
        overflow: "hidden",
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: C.card,
      }}
    >
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        keyboardType={keyboardType ?? "default"}
        autoCapitalize={autoCapitalize ?? "sentences"}
        secureTextEntry={secureTextEntry}
        style={{
          flex: 1,
          paddingHorizontal: 16,
          height: 54,
          fontSize: 15,
          fontWeight: "500",
          color: C.textPrimary,
        }}
      />
      {rightElement && (
        <View style={{ paddingRight: 14 }}>{rightElement}</View>
      )}
    </MotiView>
  );
}

// ── Generic bottom-sheet picker ────────────────────────────
function BottomSheetPicker<T extends { id: string; name: string }>({
  items,
  selectedId,
  onSelect,
  loading,
  placeholder,
  title,
  renderSubtitle,
  accentColor,
  disabled,
}: {
  items: T[];
  selectedId: string;
  onSelect: (item: T) => void;
  loading: boolean;
  placeholder: string;
  title: string;
  renderSubtitle?: (item: T) => string;
  accentColor?: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = items.find((b) => b.id === selectedId);
  const accent = accentColor ?? C.green;
  const selectedBorderColor =
    accentColor === C.violet ? C.violetBorder : C.greenBorder;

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
            borderColor: selectedId ? selectedBorderColor : C.inputBorder,
            opacity: disabled ? 0.45 : 1,
          }}
          transition={{ type: "timing", duration: 200 }}
          style={{
            borderRadius: 16,
            borderWidth: 1.5,
            backgroundColor: C.card,
            height: 54,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          {loading ? (
            <ActivityIndicator size="small" color={accent} />
          ) : (
            <>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "500",
                  color: selected ? C.textPrimary : C.muted,
                  flex: 1,
                }}
                numberOfLines={1}
              >
                {selected ? selected.name : placeholder}
              </Text>
              <ChevronDown size={18} color={C.muted} strokeWidth={2} />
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
          style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)" }}
          onPress={() => setOpen(false)}
        >
          <View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: C.card,
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingTop: 20,
              paddingBottom: 36,
              maxHeight: "60%",
            }}
          >
            {/* handle bar */}
            <View
              style={{
                width: 36,
                height: 4,
                borderRadius: 2,
                backgroundColor: C.mutedLight,
                alignSelf: "center",
                marginBottom: 16,
              }}
            />
            <Text
              style={{
                fontSize: 14,
                fontWeight: "700",
                color: C.label,
                textTransform: "uppercase",
                letterSpacing: 1.1,
                marginBottom: 16,
                paddingHorizontal: 20,
              }}
            >
              {title}
            </Text>
            <FlatList
              data={items}
              keyExtractor={(b) => b.id}
              renderItem={({ item, index }) => {
                const isSelected = item.id === selectedId;
                const subtitle = renderSubtitle?.(item);
                return (
                  <MotiView
                    from={{ opacity: 0, translateY: 6 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{
                      type: "timing",
                      duration: 220,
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
                        backgroundColor: isSelected
                          ? accentColor === C.violet
                            ? C.violetFaint
                            : C.greenFaint
                          : C.card,
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: isSelected ? "700" : "500",
                            color: isSelected ? accent : C.textPrimary,
                          }}
                        >
                          {item.name}
                        </Text>
                        {subtitle && (
                          <Text
                            style={{
                              fontSize: 12,
                              color: C.muted,
                              marginTop: 2,
                            }}
                          >
                            {subtitle}
                          </Text>
                        )}
                      </View>
                      {isSelected && (
                        <Check size={18} color={accent} strokeWidth={2.5} />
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

// ── Save button ─────────────────────────────────────────────
function SaveButton({
  onPress,
  disabled,
  saving,
  saved,
  idleLabel,
  savedLabel,
  icon,
  accentColor,
}: {
  onPress: () => void;
  disabled: boolean;
  saving: boolean;
  saved: boolean;
  idleLabel: string;
  savedLabel: string;
  icon: React.ReactNode;
  accentColor?: string;
}) {
  const accent = accentColor ?? C.green;
  const active = !disabled && !saving;

  return (
    <Pressable onPress={onPress} disabled={disabled || saving}>
      <MotiView
        animate={{
          backgroundColor: saved ? accent : active ? accent : C.disabledBg,
          scale: saving ? 0.97 : 1,
        }}
        transition={{ type: "spring", damping: 16, stiffness: 200 }}
        style={{
          height: 56,
          borderRadius: 16,
          alignItems: "center",
          justifyContent: "center",
          flexDirection: "row",
          gap: 10,
          shadowColor: accent,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: active ? 0.28 : 0,
          shadowRadius: 16,
          elevation: active ? 6 : 0,
        }}
      >
        <AnimatePresence>
          {saving ? (
            <MotiView
              key="saving"
              from={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ type: "spring", damping: 18, stiffness: 220 }}
            >
              <ActivityIndicator color="#fff" />
            </MotiView>
          ) : saved ? (
            <MotiView
              key="saved"
              from={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ type: "spring", damping: 14, stiffness: 220 }}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Check size={18} color="#fff" strokeWidth={3} />
              <Text style={{ color: "#fff", fontSize: 15, fontWeight: "800" }}>
                {savedLabel}
              </Text>
            </MotiView>
          ) : (
            <MotiView
              key="idle"
              from={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "timing", duration: 160 }}
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              {icon}
              <Text
                style={{
                  color: active ? "#fff" : C.disabledText,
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

// ── Add Subject form ────────────────────────────────────────
function AddSubjectForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [nameFocused, setNameFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } = useProfessorBatches();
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
            setDescription("");
            setSelectedBatchId("");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed to create subject",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View style={{ gap: 24 }}>
      {/* illustration card — green */}
      <MotiView
        from={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 18, stiffness: 180, delay: 60 }}
        style={{
          backgroundColor: C.greenFaint,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: C.greenBorder,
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
            backgroundColor: C.green,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
          }}
        >
          <BookOpen size={26} color="#fff" strokeWidth={2} />
        </View>
        <Text
          style={{ fontSize: 15, fontWeight: "700", color: C.textPrimary }}
        >
          New Subject{selectedBatch ? ` — ${selectedBatch.name}` : ""}
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: C.muted,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          {selectedBatch
            ? `Adding to ${selectedBatch.name} · ${selectedBatch._count.subjects} subjects so far`
            : "Select a batch first, then name your subject."}
        </Text>
      </MotiView>

      {/* batch picker */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 100 }}
      >
        <FieldLabel text="Add to Batch" />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setSelectedBatchId(b.id)}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text
            style={{
              fontSize: 12,
              color: C.red,
              marginTop: 8,
              marginLeft: 4,
            }}
          >
            No batches found. Create a batch first.
          </Text>
        )}
      </MotiView>

      {/* subject name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 160 }}
      >
        <FieldLabel text="Subject Name" />
        <StyledInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Human Anatomy"
          focused={nameFocused}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          hasValue={!!name}
        />
      </MotiView>

      {/* description */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 200 }}
      >
        <FieldLabel text="Description (optional)" />
        <StyledInput
          value={description}
          onChangeText={setDescription}
          placeholder="Brief description of this subject"
          focused={descFocused}
          onFocus={() => setDescFocused(true)}
          onBlur={() => setDescFocused(false)}
          hasValue={!!description}
        />
      </MotiView>

      {/* button */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 240 }}
      >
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
              color={canSave ? "#fff" : C.disabledText}
              strokeWidth={2.5}
            />
          }
        />
      </MotiView>
    </View>
  );
}

// ── Add Topic form ──────────────────────────────────────────
function AddTopicForm() {
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameFocused, setNameFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } = useProfessorBatches();
  const { data: batchDetail, isLoading: batchDetailLoading } =
    useProfessorBatchDetail(selectedBatchId);
  const { mutate: createTopic, isPending: saving } = useCreateTopic();

  const subjects = batchDetail?.subjects ?? [];
  const selectedBatch = batches.find((b) => b.id === selectedBatchId);
  const selectedSubject = subjects.find((s) => s.id === selectedSubjectId);

  const canSave = !!name.trim() && !!selectedSubjectId && !saving;

  const handleBatchSelect = (b: BatchListItem) => {
    setSelectedBatchId(b.id);
    setSelectedSubjectId("");
  };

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
            setDescription("");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed to create topic",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View style={{ gap: 24 }}>
      {/* illustration card — VIOLET (matches topic accent) */}
      <MotiView
        from={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 18, stiffness: 180, delay: 60 }}
        style={{
          backgroundColor: C.violetFaint,
          borderRadius: 20,
          borderWidth: 1.5,
          borderColor: C.violetBorder,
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
            backgroundColor: C.violet,
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 4,
            shadowColor: C.violet,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 10,
            elevation: 5,
          }}
        >
          <BookMarked size={26} color="#fff" strokeWidth={2} />
        </View>
        <Text
          style={{ fontSize: 15, fontWeight: "700", color: C.textPrimary }}
        >
          New Topic
          {selectedSubject ? ` — ${selectedSubject.name}` : ""}
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: C.muted,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          {selectedSubject
            ? `Adding to ${selectedSubject.name} · ${selectedSubject._count.topics} topics so far`
            : "Pick a batch → subject, then name your topic."}
        </Text>
      </MotiView>

      {/* batch picker */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 100 }}
      >
        <FieldLabel text="Batch" accent={C.violet} />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={handleBatchSelect}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          accentColor={C.violet}
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text
            style={{
              fontSize: 12,
              color: C.red,
              marginTop: 8,
              marginLeft: 4,
            }}
          >
            No batches found. Create a batch first.
          </Text>
        )}
      </MotiView>

      {/* subject picker — dimmed until batch selected */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{
          opacity: selectedBatchId ? 1 : 0.4,
          translateY: 0,
        }}
        transition={{ type: "timing", duration: 360, delay: 140 }}
      >
        <FieldLabel text="Subject" accent={C.violet} />
        <BottomSheetPicker
          items={subjects}
          selectedId={selectedSubjectId}
          onSelect={(s) => setSelectedSubjectId(s.id)}
          loading={batchDetailLoading}
          placeholder={
            selectedBatchId ? "Select a subject…" : "Select a batch first"
          }
          title="Select Subject"
          accentColor={C.violet}
          disabled={!selectedBatchId}
          renderSubtitle={(s) => `${s._count.topics} topics`}
        />
      </MotiView>

      {/* topic name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 180 }}
      >
        <FieldLabel text="Topic Name" accent={C.violet} />
        <StyledInput
          value={name}
          onChangeText={setName}
          placeholder="e.g. Upper Limb Anatomy"
          focused={nameFocused}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          hasValue={!!name}
          accentColor={C.violet}
        />
      </MotiView>

      {/* description */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 210 }}
      >
        <FieldLabel text="Description (optional)" accent={C.violet} />
        <StyledInput
          value={description}
          onChangeText={setDescription}
          placeholder="What will students learn in this topic?"
          focused={descFocused}
          onFocus={() => setDescFocused(true)}
          onBlur={() => setDescFocused(false)}
          hasValue={!!description}
          accentColor={C.violet}
        />
      </MotiView>

      {/* button */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 250 }}
      >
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
              color={canSave ? "#fff" : C.disabledText}
              strokeWidth={2.5}
            />
          }
          accentColor={C.violet}
        />
      </MotiView>
    </View>
  );
}

// ── Add Student form ────────────────────────────────────────
type PayStatus = "paid" | "unpaid";

function AddStudentForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [payStatus, setPayStatus] = useState<PayStatus>("paid");
  const [selectedBatchId, setSelectedBatchId] = useState("");

  const [nameFocused, setNameFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [saved, setSaved] = useState(false);

  const { data: batches = [], isLoading: batchesLoading } = useProfessorBatches();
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
            setSelectedBatchId("");
            setPayStatus("paid");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed to add student",
            text2: err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View style={{ gap: 22 }}>
      {/* batch picker */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 60 }}
      >
        <FieldLabel text="Enroll in Batch" />
        <BottomSheetPicker
          items={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setSelectedBatchId(b.id)}
          loading={batchesLoading}
          placeholder="Select a batch…"
          title="Select Batch"
          renderSubtitle={(b) =>
            `${b._count.subjects} subjects · ${b._count.enrollments} students`
          }
        />
        {!batchesLoading && batches.length === 0 && (
          <Text
            style={{
              fontSize: 12,
              color: C.red,
              marginTop: 8,
              marginLeft: 4,
            }}
          >
            No batches found. Create a batch first.
          </Text>
        )}
      </MotiView>

      {/* full name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 110 }}
      >
        <FieldLabel text="Full Name" />
        <StyledInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="e.g. Dr. Ahmed Khan"
          focused={nameFocused}
          onFocus={() => setNameFocused(true)}
          onBlur={() => setNameFocused(false)}
          hasValue={!!fullName}
        />
      </MotiView>

      {/* email */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 150 }}
      >
        <FieldLabel text="Email Address" />
        <StyledInput
          value={email}
          onChangeText={setEmail}
          placeholder="student@university.edu"
          focused={emailFocused}
          onFocus={() => setEmailFocused(true)}
          onBlur={() => setEmailFocused(false)}
          hasValue={!!email}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </MotiView>

      {/* password */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 190 }}
      >
        <FieldLabel text="Temporary Password" />
        <StyledInput
          value={password}
          onChangeText={setPassword}
          placeholder="Min 8 characters"
          focused={passwordFocused}
          onFocus={() => setPasswordFocused(true)}
          onBlur={() => setPasswordFocused(false)}
          hasValue={!!password}
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          rightElement={
            <Pressable onPress={() => setShowPassword((v) => !v)}>
              {showPassword ? (
                <EyeOff size={18} color={C.muted} strokeWidth={2} />
              ) : (
                <Eye size={18} color={C.muted} strokeWidth={2} />
              )}
            </Pressable>
          }
        />
        <Text
          style={{
            fontSize: 11,
            color: C.muted,
            marginTop: 6,
            marginLeft: 4,
          }}
        >
          Student will receive credentials via email
        </Text>
      </MotiView>

      {/* payment status */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 220 }}
      >
        <FieldLabel text="Payment Status" />
        <View style={{ flexDirection: "row", gap: 12 }}>
          {(["paid", "unpaid"] as PayStatus[]).map((status) => {
            const selected = payStatus === status;
            const isPaid = status === "paid";
            const activeBg = isPaid ? C.green : C.red;

            return (
              <Pressable
                key={status}
                onPress={() => {
                  setPayStatus(status);
                  Haptics.selectionAsync();
                }}
                style={{ flex: 1 }}
              >
                <MotiView
                  animate={{
                    backgroundColor: selected ? activeBg : C.card,
                    borderColor: selected ? activeBg : C.cardBorder,
                    scale: selected ? 1.03 : 1,
                  }}
                  transition={{
                    type: "spring",
                    damping: 16,
                    stiffness: 220,
                  }}
                  style={{
                    borderWidth: 1.5,
                    borderRadius: 16,
                    paddingVertical: 16,
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    shadowColor: selected ? activeBg : "#000",
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: selected ? 0.22 : 0.04,
                    shadowRadius: 8,
                    elevation: selected ? 4 : 1,
                  }}
                >
                  {isPaid ? (
                    <CreditCard
                      size={22}
                      color={selected ? "#fff" : C.muted}
                      strokeWidth={2}
                    />
                  ) : (
                    <Ban
                      size={22}
                      color={selected ? "#fff" : C.muted}
                      strokeWidth={2}
                    />
                  )}
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: selected ? "#fff" : C.textSecondary,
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
      </MotiView>

      {/* button */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 360, delay: 260 }}
      >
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
              color={canSave ? "#fff" : C.disabledText}
              strokeWidth={2.5}
            />
          }
        />
      </MotiView>
    </View>
  );
}

// ── Screen ──────────────────────────────────────────────────
type Tab = "subject" | "topic" | "student";

const TABS: {
  id: Tab;
  label: string;
  icon: any;
  accent: string;
  faint: string;
}[] = [
  {
    id: "subject",
    label: "Subject",
    icon: BookOpen,
    accent: C.green,
    faint: C.greenFaint,
  },
  {
    id: "topic",
    label: "Topic",
    icon: BookMarked,
    accent: C.violet,
    faint: C.violetFaint,
  },
  {
    id: "student",
    label: "Student",
    icon: UserPlus,
    accent: C.green,
    faint: C.greenFaint,
  },
];

export default function AddClass() {
  const [activeTab, setActiveTab] = useState<Tab>("subject");

  const activeTabConfig = TABS.find((t) => t.id === activeTab)!;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            paddingHorizontal: 22,
            paddingTop: 28,
            paddingBottom: 48,
          }}
        >
          {/* ── header ── */}
          <MotiView
            from={{ opacity: 0, translateY: -14 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 200 }}
            style={{
              marginBottom: 28,
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
            }}
          >
            <MotiView
              animate={{
                backgroundColor: activeTabConfig.faint,
                borderColor:
                  activeTab === "topic" ? C.violetBorder : C.greenBorder,
              }}
              transition={{ type: "timing", duration: 300 }}
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                borderWidth: 1,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <GraduationCap
                size={22}
                color={activeTabConfig.accent}
                strokeWidth={2}
              />
            </MotiView>
            <View>
              <Text
                style={{
                  fontSize: 22,
                  fontWeight: "800",
                  color: C.textPrimary,
                  letterSpacing: -0.4,
                }}
              >
                Add New
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: C.muted,
                  fontWeight: "500",
                  marginTop: 2,
                }}
              >
                Subject, topic, or student
              </Text>
            </View>
          </MotiView>

          {/* ── 3-tab switcher ── */}
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 380, delay: 40 }}
            style={{
              flexDirection: "row",
              backgroundColor: C.disabledBg,
              borderRadius: 16,
              padding: 4,
              marginBottom: 28,
              gap: 4,
            }}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              const TabIcon = tab.icon;

              return (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    if (tab.id === activeTab) return;
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    setActiveTab(tab.id);
                  }}
                  style={{ flex: 1 }}
                >
                  <MotiView
                    animate={{
                      backgroundColor: active ? tab.accent : C.card,
                      scale: active ? 1 : 0.97,
                    }}
                    transition={{ type: "spring", damping: 20, stiffness: 260 }}
                    style={{
                      flexDirection: "column",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      paddingVertical: 10,
                      borderRadius: 12,
                      shadowColor: active ? tab.accent : "#000",
                      shadowOffset: { width: 0, height: active ? 3 : 1 },
                      shadowOpacity: active ? 0.2 : 0.04,
                      shadowRadius: active ? 6 : 2,
                      elevation: active ? 4 : 1,
                    }}
                  >
                    <TabIcon
                      size={17}
                      color={active ? "#FFFFFF" : C.textPrimary}
                      strokeWidth={active ? 2.5 : 2}
                    />
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: active ? "700" : "600",
                        color: active ? "#FFFFFF" : C.textPrimary,
                        letterSpacing: 0.2,
                      }}
                    >
                      {tab.label}
                    </Text>
                  </MotiView>
                </Pressable>
              );
            })}
          </MotiView>

          {/* ── form — key forces remount + fresh animation on tab switch ── */}
          <MotiView
            key={activeTab}
            from={{
              opacity: 0,
              translateX:
                activeTab === "subject" ? -24 : activeTab === "topic" ? 0 : 24,
            }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 200 }}
          >
            {activeTab === "subject" ? (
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