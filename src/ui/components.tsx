/**
 * Shared building blocks. Plain React Native, so every screen looks the
 * same on iOS, Android and the web preview.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, space, type, useAccent } from './theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
type Tone = 'neutral' | 'good' | 'warn' | 'bad' | 'accent';

/* ---------- screen shell ---------- */

export function Screen({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: ReactNode;
  children: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
          </View>
          {right}
        </View>
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function SectionLabel({ children }: { children: string }) {
  return (
    <Text style={styles.sectionLabel} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Divider() {
  return <View style={styles.divider} />;
}

/* ---------- controls ---------- */

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  small,
  disabled,
  accessibilityLabel,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'ghost';
  icon?: IconName;
  small?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const { accent } = useAccent();
  const primary = variant === 'primary';
  const fg = primary ? '#FFFFFF' : accent;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        small && styles.buttonSmall,
        { borderColor: accent, backgroundColor: primary ? accent : 'transparent' },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}>
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={fg} /> : null}
      <Text style={[styles.buttonText, small && styles.buttonTextSmall, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

/** A selectable chip. `multi` only changes how it is announced. */
export function Chip({
  label,
  selected,
  onPress,
  multi,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  multi?: boolean;
}) {
  const { accent } = useAccent();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={multi ? 'checkbox' : 'radio'}
      accessibilityState={multi ? { checked: selected } : { selected }}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: accent, borderColor: accent },
        pressed && styles.pressed,
      ]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
}

/** On/off switch in the storefront's color. */
export function Toggle({ value, onValueChange, label }: { value: boolean; onValueChange: (value: boolean) => void; label: string }) {
  const { accent } = useAccent();
  /* react-native-web colors the "on" thumb with its own prop; native uses thumbColor for both states */
  const webOnly = Platform.OS === 'web' ? ({ activeThumbColor: '#FFFFFF' } as object) : null;
  return (
    <Switch
      value={value}
      onValueChange={onValueChange}
      accessibilityLabel={label}
      trackColor={{ true: accent, false: colors.rule2 }}
      thumbColor="#FFFFFF"
      {...webOnly}
    />
  );
}

export function ChipGroup({ children }: { children: ReactNode }) {
  return <View style={styles.chipGroup}>{children}</View>;
}

/* ---------- display ---------- */

export function Pill({ label, tone = 'neutral', icon }: { label: string; tone?: Tone; icon?: IconName }) {
  const { accent, accentSoft } = useAccent();
  const palette: Record<Tone, [string, string]> = {
    neutral: [colors.paper2, colors.slate],
    good: [colors.goSoft, colors.go],
    warn: [colors.amberSoft, colors.amber],
    bad: [colors.coralSoft, colors.coral],
    accent: [accentSoft, accent],
  };
  const [bg, fg] = palette[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <Ionicons name={icon} size={13} color={fg} /> : null}
      <Text style={[styles.pillText, { color: fg }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({ percent, tone = 'accent', label }: { percent: number; tone?: Tone; label: string }) {
  const { accent } = useAccent();
  const fill = tone === 'bad' ? colors.coral : tone === 'warn' ? '#C98A2B' : tone === 'good' ? colors.go : accent;
  const value = Math.max(0, Math.min(100, percent));
  return (
    <View
      style={styles.barTrack}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: value }}>
      <View style={[styles.barFill, { width: `${value}%`, backgroundColor: fill }]} />
    </View>
  );
}

export function IconBadge({ name, tone = 'accent' }: { name: IconName; tone?: 'accent' | 'warn' }) {
  const { accent, accentSoft } = useAccent();
  const bg = tone === 'warn' ? colors.amberSoft : accentSoft;
  const fg = tone === 'warn' ? colors.amber : accent;
  return (
    <View style={[styles.iconBadge, { backgroundColor: bg }]}>
      <Ionicons name={name} size={22} color={fg} />
    </View>
  );
}

/** A row of step segments with the current step named underneath. */
export function StepTracker({ steps, current }: { steps: readonly string[]; current: number }) {
  const { accent } = useAccent();
  return (
    <View accessible accessibilityLabel={`Step ${current + 1} of ${steps.length}: ${steps[current]}`}>
      <View style={styles.steps}>
        {steps.map((s, i) => (
          <View key={s} style={[styles.step, { backgroundColor: i <= current ? accent : colors.rule }]} />
        ))}
      </View>
      <View style={styles.stepLabels}>
        {steps.map((s, i) => (
          <Text key={s} style={[styles.stepLabel, i === current && styles.stepLabelOn]} numberOfLines={1}>
            {s}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  scroll: { padding: space.lg, paddingBottom: space.xxl, gap: space.md },
  header: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: space.md, marginBottom: space.xs },
  headerText: { flex: 1 },
  title: { ...type.title, color: colors.ink },
  subtitle: { ...type.small, color: colors.slate, marginTop: 2 },
  sectionLabel: { ...type.label, color: colors.slate, marginTop: space.md },
  card: { backgroundColor: colors.card, borderColor: colors.rule, borderWidth: 1, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  divider: { height: 1, backgroundColor: colors.rule },

  button: { minHeight: 48, borderRadius: radius.md, borderWidth: 1.5, paddingHorizontal: space.lg, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm },
  buttonSmall: { minHeight: 40, paddingHorizontal: space.md },
  buttonText: { fontSize: 16, fontWeight: '700' },
  buttonTextSmall: { fontSize: 14.5 },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },

  chipGroup: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1.5, borderColor: colors.rule2, backgroundColor: colors.card },
  chipText: { fontSize: 14.5, fontWeight: '600', color: colors.ink },
  chipTextOn: { color: '#FFFFFF' },

  pill: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { fontSize: 12.5, fontWeight: '700' },

  barTrack: { height: 8, borderRadius: radius.pill, backgroundColor: colors.rule, overflow: 'hidden' },
  barFill: { height: 8, borderRadius: radius.pill },

  iconBadge: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },

  steps: { flexDirection: 'row', gap: 4 },
  step: { flex: 1, height: 6, borderRadius: radius.pill },
  stepLabels: { flexDirection: 'row', gap: 4, marginTop: 6 },
  stepLabel: { flex: 1, fontSize: 11.5, fontWeight: '600', color: colors.slate, textAlign: 'center' },
  stepLabelOn: { color: colors.ink, fontWeight: '700' },
});
