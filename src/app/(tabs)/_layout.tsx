/**
 * Tabs are decided by the storefront's facility type. Every module has a
 * screen file; a module the facility does not offer gets `href: null`,
 * which removes it from the tab bar and from navigation.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { getFacility, hasModule, moduleLabel, type ModuleId } from '@/data/facilities';
import { useAppState } from '@/state/store';
import type { IconName } from '@/ui/components';
import { colors } from '@/ui/theme';

/** Tab icons, in tab order. A Record, so a module without a tab fails the typecheck. */
const MODULE_ICONS: Record<ModuleId, IconName> = {
  appointments: 'calendar-outline',
  medications: 'medical-outline',
  refills: 'refresh-outline',
  delivery: 'cube-outline',
  results: 'flask-outline',
  careplan: 'checkbox-outline',
  forms: 'document-text-outline',
};
const MODULE_TABS = (Object.keys(MODULE_ICONS) as ModuleId[]).map((name) => ({ name, icon: MODULE_ICONS[name] }));

/** Tab bar icon. The navigator can hand over a non-string color, so fall back to the neutral one. */
function tabIcon(name: IconName) {
  return function TabIcon({ color, size }: { color: unknown; size: number }) {
    return <Ionicons name={name} size={size} color={typeof color === 'string' ? color : colors.slate} />;
  };
}

export default function TabsLayout() {
  const { hydrated, facilityId } = useAppState();
  const facility = getFacility(facilityId);
  const insets = useSafeAreaInsets();

  if (!hydrated) return null;
  if (!facility) return <Redirect href="/" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: facility.accent,
        tabBarInactiveTintColor: colors.slate,
        /* room for the icon and a full label line, plus the home-indicator inset on phones */
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.rule, height: 62 + insets.bottom, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11.5, lineHeight: 15, fontWeight: '600' },
      }}>
      <Tabs.Screen
        name="home"
        options={{ title: 'Home', tabBarIcon: tabIcon('home-outline') }}
      />
      {MODULE_TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: moduleLabel(facility, tab.name),
            href: hasModule(facility, tab.name) ? undefined : null,
            tabBarIcon: tabIcon(tab.icon),
          }}
        />
      ))}
      <Tabs.Screen
        name="account"
        options={{ title: 'Account', tabBarIcon: tabIcon('person-circle-outline') }}
      />
    </Tabs>
  );
}
