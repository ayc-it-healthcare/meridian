/**
 * Lab, imaging and exam results the care team has released, each with a
 * plain-language summary. Opening one marks it as seen.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { moduleLabel } from '@/data/facilities';
import { dayLabel } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { useAppState, useDispatch } from '@/state/store';
import { Button, Card, IconBadge, Pill, Screen } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

export default function Results() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();
  const [open, setOpen] = useState<string | null>(null);

  if (!facility) return null;

  return (
    <Screen title={moduleLabel(facility, 'results')} subtitle="Released by your care team">
      {state.results.length === 0 ? (
        <Card>
          <Text style={styles.sub}>No results yet. They appear here once your care team has reviewed them.</Text>
        </Card>
      ) : null}

      {state.results.map((r) => (
        <Card key={r.id}>
          <View style={styles.row}>
            <IconBadge name="flask-outline" />
            <View style={styles.grow}>
              <Text style={styles.title}>{r.name}</Text>
              <Text style={styles.sub}>{dayLabel(-r.daysAgo)}</Text>
            </View>
            <Pill label={r.viewed ? 'Seen' : 'New'} tone={r.viewed ? 'neutral' : 'accent'} />
          </View>
          {open === r.id ? (
            <>
              <Pill
                label={r.flag === 'review' ? 'Your care team will follow up' : 'In the normal range'}
                tone={r.flag === 'review' ? 'warn' : 'good'}
                icon={r.flag === 'review' ? 'alert-circle-outline' : 'checkmark'}
              />
              <Text style={styles.body}>{r.summary}</Text>
              <Button small variant="ghost" label="Close" onPress={() => setOpen(null)} />
            </>
          ) : (
            <Button
              small
              variant={r.viewed ? 'ghost' : 'primary'}
              label="View result"
              accessibilityLabel={`View ${r.name}`}
              onPress={() => {
                setOpen(r.id);
                dispatch({ type: 'viewResult', resultId: r.id });
              }}
            />
          )}
        </Card>
      ))}

      <Text style={styles.sub}>Questions about a result? Ask at your next visit or call the office. Sample data only.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  title: { ...type.bodyStrong, color: colors.ink },
  body: { ...type.body, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
});
