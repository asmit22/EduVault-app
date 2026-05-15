import { useEffect } from 'react'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import * as SplashScreen from 'expo-splash-screen'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { setBackgroundColorAsync, setBehaviorAsync } from 'expo-navigation-bar'  // ← fixed
import { AuthProvider } from '../context/AuthContext'
import { colors } from '../constants/theme'

SplashScreen.preventAutoHideAsync()

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync()
    setBackgroundColorAsync(colors.bgCard)    // ← fixed
    setBehaviorAsync('overlay-swipe')         // ← fixed
  }, [])

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" backgroundColor={colors.bg} />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)/login" />
          <Stack.Screen name="(auth)/signup" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen
            name="admin/index"
            options={{
              headerShown: true,
              title: 'Admin Panel',
              headerStyle: { backgroundColor: colors.bgCard },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '600' },
            }}
          />
          <Stack.Screen
            name="admin/users"
            options={{
              headerShown: true,
              title: 'Manage Users',
              headerStyle: { backgroundColor: colors.bgCard },
              headerTintColor: colors.text,
              headerTitleStyle: { fontWeight: '600' },
            }}
          />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  )
}