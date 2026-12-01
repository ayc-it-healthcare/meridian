/**
 * The care plan: what the care team asked for each day (a discharge plan,
 * home exercises, practice between therapy sessions), checked off at home,
 * plus a one-tap how-are-you check-in the team can see.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { moduleLabel } from '@/data/facilities';
import { useFacility } from '@/state/facility';
import { planProgress, useAppState, useDispatch } from '@/state/store';
import { Card, Chip, ChipGroup, Pill, ProgressBar, Screen, SectionLabel } from '@/ui/components';
import { colors, radius, space, type, useAccent } from '@/ui/theme';

const FEELINGS = ['Rough', 'Not great', 'Okay', 'Good', 'Great'];

export default function CarePlan() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();
  const { accent } = useAccent();

  if (!facility) return null;

  const label = moduleLabel(facility, 'careplan');
  const progress = planProgress(state.plan);

  return (
    <Screen title={label} subtitle="From your care team, for today">
      <Card>
        <Text style={styles.title}>
          {progress.done} of {progress.total} done today
        </Text>
        <ProgressBar percent={progress.percent} label={`${progress.percent} percent of today's plan done`} />
      </Card>

      <SectionLabel>Today</SectionLabel>
      {state.plan.map((item) => (
        <Pressable
          key={item.id}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.done }}
          accessibilityLabel={item.title}
          onPress={() => dispatch({ type: 'togglePlanItem', itemId: item.id })}
          style={({ pressed }) => [styles.item, item.done && styles.itemDone, pressed && styles.pressed]}>
          <Ionicons name={item.done ? 'checkmark-circle' : 'ellipse-outline'} size={28} color={item.done ? accent : colors.rule2} />
          <View style={styles.grow}>
            <Text style={[styles.title, item.done && styles.titleDone]}>{item.title}</Text>
            <Text style={styles.sub}>{item.detail}</Text>
          </View>
        </Pressable>
      ))}

      <SectionLabel>How are you feeling today?</SectionLabel>
      <Card>
        <ChipGroup>
          {FEELINGS.map((f, i) => (
            <Chip key={f} label={f} selected={state.checkin === i + 1} onPress={() => dispatch({ type: 'setCheckin', value: i + 1 })} />
          ))}
        </ChipGroup>
        {state.checkin ? (
          <Pill label="Shared with your care team" tone="good" icon="checkmark" />
        ) : (
          <Text style={styles.sub}>One tap. Your care team sees how the week is going.</Text>
        )}
      </Card>
      <Text style={styles.sub}>If something feels urgent, call the office. For an emergency, call 911.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.card,
    borderColor: colors.rule, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, minHeight: 64,
  },
  itemDone: { backgroundColor: colors.paper },
  pressed: { opacity: 0.75 },
  title: { ...type.bodyStrong, color: colors.ink },
  titleDone: { color: colors.slate },
  sub: { ...type.small, color: colors.slate },
});
