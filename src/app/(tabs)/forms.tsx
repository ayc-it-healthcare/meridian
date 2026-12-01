/**
 * What to do before the visit: prep instructions to acknowledge (fasting
 * before a blood draw) and forms to fill in at home instead of on a
 * clipboard in the waiting room.
 */
import { StyleSheet, Text, View } from 'react-native';

import { moduleLabel } from '@/data/facilities';
import { useFacility } from '@/state/facility';
import { useAppState, useDispatch } from '@/state/store';
import { Button, Card, IconBadge, Pill, Screen, SectionLabel } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

export default function Forms() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();

  if (!facility) return null;

  const prep = state.forms.filter((f) => f.kind === 'prep');
  const forms = state.forms.filter((f) => f.kind === 'form');
  const left = forms.filter((f) => !f.done).length;

  return (
    <Screen title={moduleLabel(facility, 'forms')} subtitle="Before your visit">
      {prep.length ? <SectionLabel>Prep</SectionLabel> : null}
      {prep.map((p) => (
        <Card key={p.id}>
          <View style={styles.row}>
            <IconBadge name="alert-circle-outline" tone={p.done ? 'accent' : 'warn'} />
            <View style={styles.grow}>
              <Text style={styles.title}>{p.title}</Text>
              <Text style={styles.sub}>{p.detail}</Text>
            </View>
          </View>
          {p.done ? (
            <Pill label="Got it" tone="good" icon="checkmark" />
          ) : (
            <Button small label="Got it" accessibilityLabel={`Got it: ${p.title}`} onPress={() => dispatch({ type: 'completeForm', formId: p.id })} />
          )}
        </Card>
      ))}

      <SectionLabel>{left ? `Forms · ${left} to do` : 'Forms'}</SectionLabel>
      {forms.map((f) => (
        <Card key={f.id}>
          <View style={styles.row}>
            <IconBadge name="document-text-outline" />
            <View style={styles.grow}>
              <Text style={styles.title}>{f.title}</Text>
              <Text style={styles.sub}>
                {f.detail}
                {f.minutes ? ` · about ${f.minutes} min` : ''}
              </Text>
            </View>
            {f.done ? <Pill label="Done" tone="good" icon="checkmark" /> : null}
          </View>
          {f.done ? null : (
            <Button small label="Fill in now" accessibilityLabel={`Fill in ${f.title}`} onPress={() => dispatch({ type: 'completeForm', formId: f.id })} />
          )}
        </Card>
      ))}
      <Text style={styles.sub}>In the live app each form opens here. In this demo, Fill in now marks it done.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  title: { ...type.bodyStrong, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
});
