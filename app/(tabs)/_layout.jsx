import { Tabs } from 'expo-router'
import { Text } from 'react-native'
import { colors, fontSize } from '../../constants/theme'

function TabEmoji({ emoji }) {
  return <Text style={{ fontSize: 22 }}>{emoji}</Text>
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.bgCard,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 10,
          paddingTop: 8,
          elevation: 0,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: {
          fontSize: fontSize.xs,
          fontWeight: '500',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabEmoji emoji="🏠" />,
        }}
      />
      <Tabs.Screen
        name="papers"
        options={{
          title: 'Papers',
          tabBarIcon: ({ color }) => <TabEmoji emoji="📄" />,
        }}
      />
      <Tabs.Screen
        name="notes"
        options={{
          title: 'Notes',
          tabBarIcon: ({ color }) => <TabEmoji emoji="📚" />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <TabEmoji emoji="👤" />,
        }}
      />
    </Tabs>
  )
}