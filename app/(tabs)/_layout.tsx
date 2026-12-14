import Tabs from 'expo-router/js-tabs';
import { TabIcon, TabIconName } from '../../src/components/TabIcon';
import { colors, fonts } from '../../src/theme';

const TABS: { name: string; title: string; icon: TabIconName }[] = [
  { name: 'index', title: 'Today', icon: 'today' },
  { name: 'stats', title: 'Stats', icon: 'stats' },
  { name: 'money', title: 'Money', icon: 'money' },
  { name: 'weight', title: 'Weight', icon: 'weight' },
  { name: 'settings', title: 'Settings', icon: 'settings' },
];

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.ivory },
        tabBarStyle: {
          backgroundColor: colors.black,
          borderTopWidth: 0,
          height: 72,
          paddingTop: 8,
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
