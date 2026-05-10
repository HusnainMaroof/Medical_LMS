import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { X } from "lucide-react-native";

export default function Modal() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-white px-6 pt-16">
      {/* Header */}
      <View className="flex-row items-center justify-between mb-8">
        <Text className="text-xl font-black text-slate-900 uppercase tracking-tight">
          Info
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="w-10 h-10 bg-slate-100 rounded-xl items-center justify-center"
        >
          <X size={18} color="#581C87" strokeWidth={2.5} />
        </Pressable>
      </View>

      {/* Content */}
      <Text className="text-slate-500 font-bold text-sm leading-relaxed">
        HealthCenter Medical LMS — v1.0.0
      </Text>
    </View>
  );
}
