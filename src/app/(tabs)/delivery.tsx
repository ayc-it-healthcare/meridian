/** Delivery tracking for storefronts that deliver. */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { moduleLabel } from '@/data/facilities';
import { DELIVERY_STEPS, medLabel } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { useAppState, useDispatch } from '@/state/store';
import { Button, Card, Chip, ChipGroup, Divider, IconBadge, Pill, Screen, SectionLabel, StepTracker } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

const WINDOWS = ['Morning', 'Afternoon', 'Evening'];

export default function Delivery() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();
  const [windowChoice, setWindowChoice] = useState(WINDOWS[1]);

  if (!facility) return null;

  const step = state.deliveryStep;
  const delivered = step === DELIVERY_STEPS.length - 1;
  const items = state.meds.slice(0, 2);

  return (
    <Screen title={moduleLabel(facility, 'delivery')} subtitle={`From ${facility.name}`}>
      <SectionLabel>Today's delivery</SectionLabel>
      <Card>
        <View style={styles.row}>
          <IconBadge name="cube-outline" />
          <View style={styles.grow}>
            <Text style={styles.title}>{DELIVERY_STEPS[step]}</Text>
            <Text style={styles.sub}>{delivered ? 'Left at your door.' : 'Arriving today, 2 to 4 PM'}</Text>
          </View>
          <Pill label={delivered ? 'Done' : 'In progress'} tone={delivered ? 'good' : 'accent'} />
        </View>
        <StepTracker steps={DELIVERY_STEPS} current={step} />
        <Button small variant="ghost" label={delivered ? 'Demo: start over' : 'Demo: next step'} onPress={() => dispatch({ type: 'advanceDelivery' })} />
      </Card>

      <SectionLabel>In this delivery</SectionLabel>
      <Card>
        {items.map((med, i) => (
          <View key={med.id} style={styles.itemWrap}>
            {i > 0 ? <Divider /> : null}
            <View style={styles.row}>
              <View style={[styles.dot, { backgroundColor: med.color }]} />
              <View style={styles.grow}>
                <Text style={styles.title}>{medLabel(med)}</Text>
                <Text style={styles.sub}>30-day supply</Text>
              </View>
            </View>
          </View>
        ))}
      </Card>

      <SectionLabel>Preferred delivery window</SectionLabel>
      <ChipGroup>
        {WINDOWS.map((w) => (
          <Chip key={w} label={w} selected={windowChoice === w} onPress={() => setWindowChoice(w)} />
        ))}
      </ChipGroup>
      <Text style={styles.sub}>Used for your next delivery. A signature may be required for some medications.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  itemWrap: { gap: space.md },
  dot: { width: 12, height: 12, borderRadius: 6 },
  title: { ...type.bodyStrong, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
});
