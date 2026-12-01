/**
 * Refill reminders and refill information: supply on hand, refills left,
 * last fill, a request button, and the status of requests in progress.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { hasModule, moduleLabel } from '@/data/facilities';
import { REFILL_STEPS, dayLabel, medLabel, type RefillRequest } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { openRefill, useAppState, useDispatch } from '@/state/store';
import { Button, Card, Chip, ChipGroup, Pill, ProgressBar, Screen, SectionLabel, StepTracker, Toggle } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

const LEAD_OPTIONS = [3, 5, 7];

export default function Refills() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();
  const [method, setMethod] = useState<RefillRequest['method']>('pickup');

  if (!facility) return null;

  const canDeliver = hasModule(facility, 'delivery');
  const meds = [...state.meds].sort((a, b) => a.supplyDays - b.supplyDays);
  const inProgress = state.refills;

  return (
    <Screen title={moduleLabel(facility, 'refills')} subtitle="Supply, reminders and requests">
      <SectionLabel>Reminders</SectionLabel>
      <Card>
        <View style={styles.row}>
          <View style={styles.grow}>
            <Text style={styles.title}>Remind me before I run out</Text>
            <Text style={styles.sub}>
              {state.refillReminder.on ? `${state.refillReminder.leadDays} days before, for every prescription` : 'Reminders are off'}
            </Text>
          </View>
          <Toggle value={state.refillReminder.on} onValueChange={(on) => dispatch({ type: 'setRefillReminder', on })} label="Refill reminders" />
        </View>
        {state.refillReminder.on ? (
          <ChipGroup>
            {LEAD_OPTIONS.map((n) => (
              <Chip
                key={n}
                label={`${n} days`}
                selected={state.refillReminder.leadDays === n}
                onPress={() => dispatch({ type: 'setRefillReminder', leadDays: n })}
              />
            ))}
          </ChipGroup>
        ) : null}
      </Card>

      {canDeliver ? (
        <>
          <SectionLabel>How you get refills</SectionLabel>
          <ChipGroup>
            <Chip label="Pick up" selected={method === 'pickup'} onPress={() => setMethod('pickup')} />
            <Chip label="Deliver to me" selected={method === 'delivery'} onPress={() => setMethod('delivery')} />
          </ChipGroup>
        </>
      ) : null}

      {inProgress.length > 0 ? <SectionLabel>Requests</SectionLabel> : null}
      {inProgress.map((r) => {
        const med = state.meds.find((m) => m.id === r.medId);
        if (!med) return null;
        const done = r.step >= REFILL_STEPS.length - 1;
        return (
          <Card key={r.id}>
            <View style={styles.row}>
              <View style={styles.grow}>
                <Text style={styles.title}>{medLabel(med)}</Text>
                <Text style={styles.sub}>{r.method === 'delivery' ? 'Delivery' : 'Pickup'}</Text>
              </View>
              <Pill label={REFILL_STEPS[r.step]} tone={done ? 'good' : 'accent'} />
            </View>
            <StepTracker steps={REFILL_STEPS} current={r.step} />
            {done ? null : <Button small variant="ghost" label="Demo: next step" onPress={() => dispatch({ type: 'advanceRefill', refillId: r.id })} />}
          </Card>
        );
      })}

      <SectionLabel>Your prescriptions</SectionLabel>
      {meds.map((med) => {
        const tone = med.supplyDays <= 7 ? 'bad' : med.supplyDays <= 14 ? 'warn' : 'good';
        const open = openRefill(state, med.id);
        return (
          <Card key={med.id}>
            <View style={styles.row}>
              <View style={[styles.dot, { backgroundColor: med.color }]} />
              <View style={styles.grow}>
                <Text style={styles.title}>{medLabel(med)}</Text>
                <Text style={styles.sub}>{med.condition}</Text>
              </View>
              <Pill label={`${med.supplyDays} days left`} tone={tone} />
            </View>
            <ProgressBar percent={(med.supplyDays / 30) * 100} tone={tone} label={`${med.supplyDays} days of supply left`} />
            <View style={styles.facts}>
              <Fact label="Runs out" value={dayLabel(med.supplyDays)} />
              <Fact label="Refills left" value={String(med.refillsLeft)} />
              <Fact label="Last filled" value={dayLabel(-med.lastFilledDaysAgo)} />
            </View>
            {open ? (
              <Pill label={`Refill ${REFILL_STEPS[open.step].toLowerCase()}`} tone="accent" icon="time-outline" />
            ) : (
              <Button
                label={med.refillsLeft === 0 ? 'Ask for a renewal' : 'Request refill'}
                accessibilityLabel={`${med.refillsLeft === 0 ? 'Ask for a renewal of' : 'Request refill of'} ${medLabel(med)}`}
                variant={tone === 'good' ? 'ghost' : 'primary'}
                onPress={() => dispatch({ type: 'requestRefill', medId: med.id, method: canDeliver ? method : 'pickup' })}
              />
            )}
            {med.refillsLeft === 0 && !open ? <Text style={styles.sub}>No refills remaining. Your prescriber will be asked for a new prescription.</Text> : null}
          </Card>
        );
      })}
    </Screen>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text style={styles.factValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  title: { ...type.bodyStrong, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
  facts: { flexDirection: 'row', gap: space.sm },
  fact: { flex: 1, backgroundColor: colors.paper, borderRadius: 10, paddingVertical: space.sm, paddingHorizontal: 10 },
  factLabel: { fontSize: 12, fontWeight: '600', color: colors.slate },
  factValue: { fontSize: 14.5, fontWeight: '700', color: colors.ink, marginTop: 1 },
});
