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
import * as Haptics from "expo-haptics";
import {
  BookOpen,
  UserPlus,
  Check,
  GraduationCap,
  CreditCard,
  Ban,
} from "lucide-react-native";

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
      style={{ borderRadius: 16, borderWidth: 1.5, overflow: "hidden" }}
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
        style={{
          backgroundColor: C.card,
          paddingHorizontal: 16,
          height: 54,
          fontSize: 15,
          fontWeight: "500",
          color: C.textPrimary,
        }}
      />
    </MotiView>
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
    <Pressable onPress={onPress} disabled={disabled}>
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

// ── add subject ────────────────────────────────────────────
function AddSubjectForm() {
  const [name, setName] = useState("");
  const [nameFocused, setNameFocused] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!name) return;
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        setSaved(false);
        setName("");
      }, 2000);
    }, 1500);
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
        <Text style={{ fontSize: 15, fontWeight: "700", color: C.textPrimary }}>
          New Subject
        </Text>
        <Text
          style={{
            fontSize: 13,
            color: C.muted,
            textAlign: "center",
            lineHeight: 18,
          }}
        >
          Enter the subject name and tap Add Subject to create it.
        </Text>
      </MotiView>

      {/* subject name */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 140 }}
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

      {/* button */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 200 }}
      >
        <SaveButton
          onPress={handleSave}
          disabled={!name || saving}
          saving={saving}
          saved={saved}
          idleLabel="Add Subject"
          savedLabel="Subject Created!"
          icon={
            <BookOpen
              size={18}
              color={name ? "#fff" : C.disabledText}
              strokeWidth={2.5}
            />
          }
        />
      </MotiView>
    </View>
  );
}

// ── add student ────────────────────────────────────────────
type PayStatus = "paid" | "unpaid";

function AddStudentForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [payStatus, setPayStatus] = useState<PayStatus>("paid");

  const [firstFocused, setFirstFocused] = useState(false);
  const [lastFocused, setLastFocused] = useState(false);
  const [emailFocused, setEmailFocused] = useState(false);

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    if (!firstName || !email) return;
    setSaving(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      setSaving(false);
      setSaved(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setTimeout(() => {
        setSaved(false);
        setFirstName("");
        setLastName("");
        setEmail("");
        setPayStatus("paid");
      }, 2000);
    }, 1500);
  };

  const canSave = !!firstName && !!email && !saving;

  return (
    <View style={{ gap: 22 }}>
      {/* full name row */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 80 }}
      >
        <FieldLabel text="Full Name" />
        <View style={{ flexDirection: "row", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <StyledInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="First"
              focused={firstFocused}
              onFocus={() => setFirstFocused(true)}
              onBlur={() => setFirstFocused(false)}
              hasValue={!!firstName}
            />
          </View>
          <View style={{ flex: 1 }}>
            <StyledInput
              value={lastName}
              onChangeText={setLastName}
              placeholder="Last"
              focused={lastFocused}
              onFocus={() => setLastFocused(true)}
              onBlur={() => setLastFocused(false)}
              hasValue={!!lastName}
            />
          </View>
        </View>
      </MotiView>

      {/* email */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 130 }}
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

      {/* paid / unpaid toggle */}
      <MotiView
        from={{ opacity: 0, translateY: 14 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 380, delay: 180 }}
      >
        <FieldLabel text="Payment Status" />
        <View style={{ flexDirection: "row", gap: 12 }}>
          {(["paid", "unpaid"] as PayStatus[]).map((status) => {
            const selected = payStatus === status;
            const isPaid = status === "paid";

            // colours per option
            const activeBg = isPaid ? C.green : "#EF4444";
            const activeBorder = isPaid ? C.green : "#EF4444";
            const activeText = "#FFFFFF";
            const idleBg = C.card;
            const idleBorder = C.cardBorder;
            const idleText = C.textSecondary;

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
                    backgroundColor: selected ? activeBg : idleBg,
                    borderColor: selected ? activeBorder : idleBorder,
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
                      color={selected ? activeText : C.muted}
                      strokeWidth={2}
                    />
                  ) : (
                    <Ban
                      size={22}
                      color={selected ? activeText : C.muted}
                      strokeWidth={2}
                    />
                  )}
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "700",
                      color: selected ? activeText : idleText,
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
        transition={{ type: "timing", duration: 380, delay: 230 }}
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
                      // ✅ Active: Green | Inactive: White (C.card)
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

                      // Added slight shadow for the inactive white cards too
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
                        // ✅ Active: White | Inactive: Black (C.textPrimary)
                        color={active ? "#FFFFFF" : C.textPrimary}
                        strokeWidth={active ? 2.5 : 2}
                      />
                    ) : (
                      <UserPlus
                        size={18}
                        // ✅ Active: White | Inactive: Black (C.textPrimary)
                        color={active ? "#FFFFFF" : C.textPrimary}
                        strokeWidth={active ? 2.5 : 2}
                      />
                    )}
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: active ? "700" : "600",
                        // ✅ Active: White | Inactive: Black (C.textPrimary)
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

          {/* ── form — key forces remount + fresh animation on tab switch ── */}
          <MotiView
            key={activeTab}
            from={{
              opacity: 0,
              translateX: activeTab === "subject" ? -24 : 24,
            }}
            animate={{ opacity: 1, translateX: 0 }}
            transition={{ type: "spring", damping: 22, stiffness: 200 }}
          >
            {activeTab === "subject" ? <AddSubjectForm /> : <AddStudentForm />}
          </MotiView>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
