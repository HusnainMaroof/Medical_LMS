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
import { MotiView } from "moti";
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
  Layers,
} from "lucide-react-native";

import type { BatchListItem } from "@/type/professor.type";
import { useCreateStudent, useCreateSubject, useProfessorBatches } from "@/hooks/useProfQuery";

// ── tokens ─────────────────────────────────────────────────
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
};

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

// ── styled input ───────────────────────────────────────────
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
}) {
  return (
    <MotiView
      animate={{
        borderColor: focused
          ? C.green
          : hasValue
            ? C.greenBorder
            : C.inputBorder,
      }}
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

// ── batch picker ───────────────────────────────────────────
function BatchPicker({
  batches,
  selectedId,
  onSelect,
  loading,
}: {
  batches: BatchListItem[];
  selectedId: string;
  onSelect: (batch: BatchListItem) => void;
  loading: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = batches.find((b) => b.id === selectedId);

  return (
    <>
      <Pressable
        onPress={() => {
          if (!loading && batches.length > 0) {
            Haptics.selectionAsync();
            setOpen(true);
          }
        }}
      >
        <MotiView
          animate={{
            borderColor: selectedId ? C.greenBorder : C.inputBorder,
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
            <ActivityIndicator size="small" color={C.green} />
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
                {selected ? selected.name : "Select a batch…"}
              </Text>
              <ChevronDown size={18} color={C.muted} strokeWidth={2} />
            </>
          )}
        </MotiView>
      </Pressable>

      {/* dropdown modal */}
      <Modal
        visible={open}
        transparent
        animationType="fade"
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
              Select Batch
            </Text>
            <FlatList
              data={batches}
              keyExtractor={(b) => b.id}
              renderItem={({ item }) => {
                const isSelected = item.id === selectedId;
                return (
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
                      backgroundColor: isSelected ? C.greenFaint : C.card,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 15,
                          fontWeight: isSelected ? "700" : "500",
                          color: isSelected ? C.green : C.textPrimary,
                        }}
                      >
                        {item.name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 12,
                          color: C.muted,
                          marginTop: 2,
                        }}
                      >
                        {item._count.subjects} subjects ·{" "}
                        {item._count.enrollments} students
                      </Text>
                    </View>
                    {isSelected && (
                      <Check size={18} color={C.green} strokeWidth={2.5} />
                    )}
                  </Pressable>
                );
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

// ── save button ────────────────────────────────────────────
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
          backgroundColor: saved ? C.green : active ? C.green : C.disabledBg,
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
          shadowColor: C.green,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: active ? 0.28 : 0,
          shadowRadius: 16,
          elevation: active ? 6 : 0,
        }}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : saved ? (
          <>
            <Check size={18} color="#fff" strokeWidth={3} />
            <Text style={{ color: "#fff", fontSize: 15, fontWeight: "800" }}>
              {savedLabel}
            </Text>
          </>
        ) : (
          <>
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
          </>
        )}
      </MotiView>
    </Pressable>
  );
}

// ── add subject form ───────────────────────────────────────
function AddSubjectForm() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("");
  const [nameFocused, setNameFocused] = useState(false);
  const [descFocused, setDescFocused] = useState(false);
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
            setDescription("");
            setSelectedBatchId("");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed to create subject",
            text2:
              err?.response?.data?.message ?? "Something went wrong",
          });
        },
      },
    );
  };

  return (
    <View style={{ gap: 24 }}>
      {/* illustration card */}
      <MotiView
        from={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: "spring", damping: 18, stiffness: 180, delay: 80 }}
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
          New Subject
          {selectedBatch ? ` — ${selectedBatch.name}` : ""}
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
        transition={{ type: "timing", duration: 380, delay: 100 }}
      >
        <FieldLabel text="Add to Batch" />
        <BatchPicker
          batches={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setSelectedBatchId(b.id)}
          loading={batchesLoading}
        />
        {!batchesLoading && batches.length === 0 && (
          <Text
            style={{ fontSize: 12, color: C.red, marginTop: 8, marginLeft: 4 }}
          >
            No batches found. Create a batch first.
          </Text>
        )}
      </MotiView>

      {/* subject name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 160 }}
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

      {/* description (optional) */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 200 }}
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
        transition={{ type: "timing", duration: 380, delay: 240 }}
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

// ── add student form ───────────────────────────────────────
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
            setSelectedBatchId("");
            setPayStatus("paid");
          }, 2000);
        },
        onError: (err: any) => {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Toast.show({
            type: "error",
            text1: "Failed to add student",
            text2:
              err?.response?.data?.message ?? "Something went wrong",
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
        transition={{ type: "timing", duration: 380, delay: 80 }}
      >
        <FieldLabel text="Enroll in Batch" />
        <BatchPicker
          batches={batches}
          selectedId={selectedBatchId}
          onSelect={(b) => setSelectedBatchId(b.id)}
          loading={batchesLoading}
        />
        {!batchesLoading && batches.length === 0 && (
          <Text
            style={{ fontSize: 12, color: C.red, marginTop: 8, marginLeft: 4 }}
          >
            No batches found. Create a batch first.
          </Text>
        )}
      </MotiView>

      {/* full name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 130 }}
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
        transition={{ type: "timing", duration: 380, delay: 170 }}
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
        transition={{ type: "timing", duration: 380, delay: 200 }}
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
        transition={{ type: "timing", duration: 380, delay: 230 }}
      >
        <FieldLabel text="Payment Status" />
        <View style={{ flexDirection: "row", gap: 12 }}>
          {(["paid", "unpaid"] as PayStatus[]).map((status) => {
            const selected = payStatus === status;
            const isPaid = status === "paid";
            const activeBg = isPaid ? C.green : C.red;
            const activeBorder = isPaid ? C.green : C.red;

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
                    borderColor: selected ? activeBorder : C.cardBorder,
                    scale: selected ? 1.03 : 1,
                  }}
                  transition={{ type: "spring", damping: 16, stiffness: 220 }}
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
        transition={{ type: "timing", duration: 380, delay: 270 }}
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

// ── screen ─────────────────────────────────────────────────
type Tab = "subject" | "student";

export default function AddClass() {
  const [activeTab, setActiveTab] = useState<Tab>("subject");

  const switchTab = (tab: Tab) => {
    if (tab === activeTab) return;
    Haptics.selectionAsync();
    setActiveTab(tab);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{ paddingHorizontal: 22, paddingTop: 28, paddingBottom: 48 }}
        >
          {/* ── header ── */}
          <MotiView
            from={{ opacity: 0, translateY: -12 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 500 }}
            style={{
              marginBottom: 28,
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
              <GraduationCap size={22} color={C.green} strokeWidth={2} />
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
                Subject or student to your LMS
              </Text>
            </View>
          </MotiView>

          {/* ── tab switcher ── */}
          <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: "timing", duration: 400, delay: 40 }}
            style={{
              flexDirection: "row",
              backgroundColor: C.disabledBg,
              borderRadius: 16,
              padding: 4,
              marginBottom: 28,
            }}
          >
            {(["subject", "student"] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <Pressable
                  key={tab}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    switchTab(tab);
                  }}
                  style={{ flex: 1 }}
                >
                  <MotiView
                    animate={{
                      backgroundColor: active ? C.green : C.card,
                      scale: active ? 1 : 0.98,
                    }}
                    transition={{ type: "spring", damping: 20, stiffness: 250 }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                      paddingVertical: 12,
                      borderRadius: 12,
                      shadowColor: "#000",
                      shadowOffset: { width: 0, height: active ? 2 : 1 },
                      shadowOpacity: active ? 0.08 : 0.04,
                      shadowRadius: active ? 4 : 2,
                      elevation: active ? 3 : 1,
                    }}
                  >
                    {tab === "subject" ? (
                      <BookOpen
                        size={18}
                        color={active ? "#FFFFFF" : C.textPrimary}
                        strokeWidth={active ? 2.5 : 2}
                      />
                    ) : (
                      <UserPlus
                        size={18}
                        color={active ? "#FFFFFF" : C.textPrimary}
                        strokeWidth={active ? 2.5 : 2}
                      />
                    )}
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: active ? "700" : "600",
                        color: active ? "#FFFFFF" : C.textPrimary,
                      }}
                    >
                      {tab === "subject" ? "Add Subject" : "Add Student"}
                    </Text>
                  </MotiView>
                </Pressable>
              );
            })}
          </MotiView>

          {/* ── form ── key forces remount + fresh animation on tab switch ── */}
          <MotiView
            key={activeTab}
            from={{
              opacity: 0,
              translateX: activeTab === "subject" ? -24 : 24,
            }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 200 }}
          >
            {activeTab === "subject" ? (
              <AddSubjectForm />
            ) : (
              <AddStudentForm />
            )}
          </MotiView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}