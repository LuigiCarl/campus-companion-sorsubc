import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { getColors } from "../constants/theme";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();
  const { isDark } = useTheme();
  const c = getColors(isDark);

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: c.background,
        }}
      >
        <ActivityIndicator size="large" color={c.primary} />
      </View>
    );
  }

  if (isAuthenticated) {
    return <Redirect href={"/(tabs)/announcements" as any} />;
  }

  return <Redirect href={"/login" as any} />;
}
