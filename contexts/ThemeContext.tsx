import React, {
    createContext,
    ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { useColorScheme } from "react-native";
import { storage, StorageKeys } from "../utils/storage";

type ThemeMode = "light" | "dark" | "system";

interface ThemeContextType {
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
  toggleDark: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await storage.get<ThemeMode>(StorageKeys.THEME);
      if (saved) setModeState(saved);
      setLoaded(true);
    })();
  }, []);

  const isDark = mode === "system" ? systemScheme === "dark" : mode === "dark";

  const setMode = useCallback(async (m: ThemeMode) => {
    setModeState(m);
    await storage.set(StorageKeys.THEME, m);
  }, []);

  const toggleDark = useCallback(() => {
    setMode(isDark ? "light" : "dark");
  }, [isDark, setMode]);

  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={{ mode, isDark, setMode, toggleDark }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
