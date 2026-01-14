import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';

export const unstable_settings = {
  anchor: '(tabs)',
};

import { SettingsProvider, useSettings } from '@/context/SettingsContext';

function LayoutContent() {
  const { theme } = useSettings();

  return (
    <ThemeProvider value={theme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen
          name="edit-profile"
          options={{
            presentation: 'modal',
            title: 'แก้ไขโปรไฟล์',
            headerStyle: { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#fff' },
            headerTintColor: theme === 'dark' ? '#fff' : '#000',
          }}
        />
        <Stack.Screen
          name="menu-form"
          options={{
            presentation: 'modal',
            title: 'จัดการเมนู',
            headerStyle: { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#fff' },
            headerTintColor: theme === 'dark' ? '#fff' : '#000',
          }}
        />
        <Stack.Screen
          name="notifications"
          options={{
            title: 'การแจ้งเตือน',
            headerStyle: { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#fff' },
            headerTintColor: theme === 'dark' ? '#fff' : '#000',
          }}
        />
        <Stack.Screen
          name="about"
          options={{
            title: 'เกี่ยวกับแอป',
            headerStyle: { backgroundColor: theme === 'dark' ? '#1a1a2e' : '#fff' },
            headerTintColor: theme === 'dark' ? '#fff' : '#000',
          }}
        />
      </Stack>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <SettingsProvider>
          <LayoutContent />
        </SettingsProvider>
      </CartProvider>
    </AuthProvider>
  );
}
