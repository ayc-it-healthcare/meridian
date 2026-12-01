/** Account: which storefront this is, and how to switch or reset the demo. */
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { moduleLabel, typeConfig } from '@/data/facilities';
import { useFacility } from '@/state/facility';
import { useDispatch } from '@/state/store';
import { Button, Card, Pill, Screen, SectionLabel } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

export default function Account() {
  const facility = useFacility();
  const dispatch = useDispatch();
  const router = useRouter();

  if (!facility) return null;
  const cfg = typeConfig(facility);

  const leave = (reset: boolean) => {
    dispatch(reset ? { type: 'reset' } : { type: 'setFacility', facilityId: null });
    router.replace('/');
  };

  return (
    <Screen title="Account" subtitle="Alex Morgan · demo patient">
      <SectionLabel>Your provider</SectionLabel>
      <Card>
        <Text style={styles.name}>{facility.name}</Text>
        <Text style={styles.sub}>
          {cfg.label} · {facility.city}
        </Text>
        <Text style={styles.sub}>{facility.hours}</Text>
        <View style={styles.pills}>
          {cfg.modules.map((m) => (
            <Pill key={m} label={moduleLabel(facility, m)} tone="accent" />
          ))}
        </View>
        <Button label="Switch provider" variant="ghost" icon="swap-horizontal-outline" onPress={() => leave(false)} />
      </Card>

      <SectionLabel>About this build</SectionLabel>
      <Card>
        <Text style={styles.body}>
          Meridian is one app for many healthcare facilities. Each facility type turns on the modules its patients need, under the
          facility's own name and color.
        </Text>
        <Text style={styles.body}>This build runs on sample data saved on this device only. It has no sign-in and sends nothing.</Text>
        <Button label="Reset demo data" variant="ghost" icon="refresh-outline" onPress={() => leave(true)} />
      </Card>

      <Text style={styles.foot}>Meridian is an AYC IT Healthcare product.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { ...type.heading, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
  body: { ...type.body, color: colors.slate },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  foot: { ...type.small, color: colors.slate, textAlign: 'center', marginTop: space.md },
});
