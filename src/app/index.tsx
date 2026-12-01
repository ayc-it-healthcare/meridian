/**
 * First screen: choose a provider. In production this is where a patient
 * finds their own hospital, clinic, practice, lab or pharmacy; here it lists
 * one demo storefront per facility type, grouped by kind of care.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Redirect, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FACILITIES, FACILITY_GROUPS, FACILITY_TYPES, moduleLabel, type Facility } from '@/data/facilities';
import { useAppState, useDispatch } from '@/state/store';
import { Pill, Screen, SectionLabel, type IconName } from '@/ui/components';
import { colors, radius, space, type } from '@/ui/theme';

const TYPE_ICON: Record<Facility['type'], IconName> = {
  clinic: 'pulse-outline',
  hospital: 'business-outline',
  'urgent-care': 'bandage-outline',
  specialist: 'heart-outline',
  'behavioral-health': 'chatbubbles-outline',
  'physical-therapy': 'walk-outline',
  dental: 'happy-outline',
  vision: 'eye-outline',
  pharmacy: 'medkit-outline',
  'lab-imaging': 'flask-outline',
  'home-health': 'home-outline',
};

export default function ChooseProvider() {
  const { hydrated, facilityId } = useAppState();
  const dispatch = useDispatch();
  const router = useRouter();

  if (!hydrated) return <View style={styles.blank} />;
  if (facilityId) return <Redirect href="/home" />;

  return (
    <Screen title="Meridian" subtitle="One app for the care you already use.">
      <Pill label="Demo · sample data only" tone="warn" icon="information-circle-outline" />
      <Text style={styles.prompt} accessibilityRole="header">
        Choose your provider
      </Text>
      <Text style={styles.help}>Each kind of care turns on the parts of Meridian its patients need.</Text>

      {FACILITY_GROUPS.map((group) => [
        <SectionLabel key={group}>{group}</SectionLabel>,
        ...FACILITIES.filter((f) => FACILITY_TYPES[f.type].group === group).map((f) => {
          const cfg = FACILITY_TYPES[f.type];
          return (
            <Pressable
              key={f.id}
              accessibilityRole="button"
              accessibilityLabel={`${f.name}, ${cfg.label}`}
              onPress={() => {
                dispatch({ type: 'setFacility', facilityId: f.id });
                router.replace('/home');
              }}
              style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
              <View style={[styles.icon, { backgroundColor: f.accentSoft }]}>
                <Ionicons name={TYPE_ICON[f.type]} size={26} color={f.accent} />
              </View>
              <View style={styles.optionText}>
                <Text style={styles.name}>{f.name}</Text>
                <Text style={styles.kind}>
                  {cfg.label} · {f.city}
                </Text>
                <Text style={styles.modules}>{cfg.modules.map((m) => moduleLabel(f, m)).join(' · ')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.slate} />
            </Pressable>
          );
        }),
      ])}
    </Screen>
  );
}

const styles = StyleSheet.create({
  blank: { flex: 1, backgroundColor: colors.paper },
  prompt: { ...type.heading, color: colors.ink, marginTop: space.md },
  help: { ...type.small, color: colors.slate, marginBottom: space.xs },
  option: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card, borderColor: colors.rule, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, minHeight: 88 },
  pressed: { opacity: 0.75 },
  icon: { width: 52, height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  optionText: { flex: 1, gap: 2 },
  name: { ...type.bodyStrong, fontSize: 17, color: colors.ink },
  kind: { ...type.small, color: colors.slate },
  modules: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: colors.ink },
});
