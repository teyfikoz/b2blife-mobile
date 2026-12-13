import { useLang } from '../../hooks/useLang';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Typography } from '../../lib/theme';
import { useTheme } from '../../lib/ThemeContext';

export default function TabLayout() {
  const { t } = useLang();
  const bottom = Math.max(8, useSafeAreaInsets().bottom);
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBg,
          borderTopColor: colors.tabBorder,
          borderTopWidth: 1,
          height: 52 + bottom,
          paddingBottom: bottom,
          paddingTop: 6,
        },
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarLabelStyle: {
          fontSize: Typography.xs,
          fontWeight: Typography.medium,
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="(discover)"
        options={{
          title: t('tab_home'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="intelligence"
        options={{
          title: t('tab_intel'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="telescope-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="agents"
        options={{
          title: t('tab_agents'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="hardware-chip-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="signals"
        options={{
          title: t('tab_signals'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="pulse-outline" size={size} color={color as string} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: t('tab_more'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="ellipsis-horizontal-circle-outline" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
