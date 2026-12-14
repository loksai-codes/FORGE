import { Redirect } from 'expo-router';
import Tabs from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabIcon, TabIconName } from '../../src/components/TabIcon';
import { devIgnoreStart, isBeforeStart } from '../../src/lib/dates';
import { colors, fonts } from '../../src/theme';

const TABS: { name: string; title: string; icon: TabIconName }[] = [
  { name: 'index', title: 'Today', icon: 'today' },
  { name: 'stats', title: 'Stats', icon: 'stats' },
  { name: 'money', title: 'Money', icon: 'money' },
  { name: 'weight', title: 'Weight', icon: 'weight' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabsLayout() {
  const insets = useSafeAreaInsets();

  // Before 2027-01-01 (IST) show the countdown, unless the dev flag is set.
  if (isBeforeStart() && !devIgnoreStart()) return <Redirect href="/countdown" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.ivory },
        tabBarStyle: {
          backgroundColor: colors.black,
          borderTopWidth: 0,
          height: 66 + insets.bottom,
          paddingTop: 8,
          paddingBottom: insets.bottom + 6,
        },
        tabBarActiveTintColor: colors.ivory,
        tabBarInactiveTintColor: colors.ivoryMuted,
        tabBarLabelStyle: { fontFamily: fonts.sansMedium, fontSize: 11 },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarIcon: ({ focused }) => <TabIcon name={t.icon} focused={focused} />,
          }}
        />
      ))}
    </Tabs>
  );
}
