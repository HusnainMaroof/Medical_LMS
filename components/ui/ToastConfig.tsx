import React from "react";
import { View, Text } from "react-native";

import { ShieldAlert, CheckCircle2, Info } from "lucide-react-native";

// Place this in a separate file e.g. components/ToastConfig.tsx and import it
export const toastConfig = {
  // ── Success ────────────────────────────────────────
  success: ({ text1, text2 }: { text1?: string; text2?: string }) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#F0FDF4",
        borderLeftWidth: 4,
        borderLeftColor: "#22C55E",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#86EFAC",
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginHorizontal: 16,
        gap: 12,
        shadowColor: "#22C55E",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: "#DCFCE7",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CheckCircle2 size={20} color="#22C55E" strokeWidth={2.5} />
      </View>
      <View style={{ flex: 1 }}>
        {text1 && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#15803D",
              marginBottom: 2,
            }}
          >
            {text1}
          </Text>
        )}
        {text2 && (
          <Text style={{ fontSize: 12, fontWeight: "500", color: "#16A34A" }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  // ── Error ──────────────────────────────────────────
  error: ({ text1, text2 }: { text1?: string; text2?: string }) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#FEF2F2",
        borderLeftWidth: 4,
        borderLeftColor: "#EF4444",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#FECACA",
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginHorizontal: 16,
        gap: 12,
        shadowColor: "#EF4444",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: "#FEE2E2",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ShieldAlert size={20} color="#EF4444" strokeWidth={2.5} />
      </View>
      <View style={{ flex: 1 }}>
        {text1 && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#B91C1C",
              marginBottom: 2,
            }}
          >
            {text1}
          </Text>
        )}
        {text2 && (
          <Text style={{ fontSize: 12, fontWeight: "500", color: "#DC2626" }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),

  // ── Info ───────────────────────────────────────────
  info: ({ text1, text2 }: { text1?: string; text2?: string }) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: "#EFF6FF",
        borderLeftWidth: 4,
        borderLeftColor: "#3B82F6",
        borderRadius: 16,
        borderWidth: 1,
        borderColor: "#BFDBFE",
        paddingHorizontal: 16,
        paddingVertical: 14,
        marginHorizontal: 16,
        gap: 12,
        shadowColor: "#3B82F6",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 6,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: "#DBEAFE",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Info size={20} color="#3B82F6" strokeWidth={2.5} />
      </View>
      <View style={{ flex: 1 }}>
        {text1 && (
          <Text
            style={{
              fontSize: 14,
              fontWeight: "700",
              color: "#1D4ED8",
              marginBottom: 2,
            }}
          >
            {text1}
          </Text>
        )}
        {text2 && (
          <Text style={{ fontSize: 12, fontWeight: "500", color: "#2563EB" }}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),
};
