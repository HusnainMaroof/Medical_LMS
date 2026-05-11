import "../global.css";
// ❌ Remove this line → import "react-native-reanimated";
import Toast from "react-native-toast-message";
import { MotiView } from "moti";
import { View, Text } from "react-native";
import { Slot } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useColorScheme } from "@/hooks/use-color-scheme";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { AuthProvider } from "@/context/AppContext";

export const unstable_settings = {
  initialRouteName: "(auth)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
        <AuthProvider>
          <Slot />
          <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
          <Toast />
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
