/**
 * Home is assembled from the storefront's modules: a pharmacy sees doses,
 * refills and deliveries; a hospital sees follow-ups, results and the
 * discharge plan; a lab sees its prep instructions first.
 */
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { hasModule, moduleLabel, typeConfig } from '@/data/facilities';
import { DELIVERY_STEPS, medLabel } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { adherence, planProgress, refillsDue, useAppState } from '@/state/store';
import { Button, Card, IconBadge, Pill, ProgressBar, Screen, StepTracker } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const state = useAppState();
  const facility = useFacility();
  const router = useRouter();
  if (!facility) return null;

  const cfg = typeConfig(facility);
  const today = adherence(state.doses);
  const due = hasModule(facility, 'refills') ? refillsDue(state) : [];
  const next = state.appointments[0];
  const isVisit = cfg.walkIn;
  const newResults = state.results.filter((r) => !r.viewed);
  const plan = planProgress(state.plan);
  const prepLeft = state.forms.filter((f) => f.kind === 'prep' && !f.done);
  const formsLeft = state.forms.filter((f) => f.kind === 'form' && !f.done);

  return (
    <Screen title={`${greeting()}, Alex`} subtitle={`${facility.name} · ${cfg.label}`}>
      <Pill label="Demo account · sample data" tone="warn" icon="information-circle-outline" />
      <Text style={styles.blurb}>{cfg.blurb}</Text>

      {hasModule(facility, 'appointments') ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="calendar-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>{next ? `Next ${cfg.visitNoun}` : isVisit ? 'Need to be seen today?' : 'No appointment booked'}</Text>
              <Text style={styles.cardSub}>{next ? `${next.reason} · ${next.when}` : isVisit ? 'Save your spot before you leave home.' : 'Request a time that works for you.'}</Text>
            </View>
          </View>
          {next ? <Pill label={next.status === 'confirmed' ? 'Confirmed' : 'Requested'} tone={next.status === 'confirmed' ? 'good' : 'warn'} /> : null}
          <Button
            label={isVisit ? 'Save my spot' : next ? `Manage ${moduleLabel(facility, 'appointments').toLowerCase()}` : 'Request an appointment'}
            variant={next ? 'ghost' : 'primary'}
            onPress={() => router.navigate('/appointments')}
          />
        </Card>
      ) : null}

      {hasModule(facility, 'medications') ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="medical-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>
                {today.taken} of {today.total} doses taken today
              </Text>
              <Text style={styles.cardSub}>{today.taken === today.total ? 'All done for today.' : 'Mark each dose as you take it.'}</Text>
            </View>
            <Text style={styles.percent}>{today.percent}%</Text>
          </View>
          <ProgressBar percent={today.percent} label={`${today.percent} percent of today's doses taken`} />
          <Button label={`Open ${moduleLabel(facility, 'medications').toLowerCase()}`} variant="ghost" onPress={() => router.navigate('/medications')} />
        </Card>
      ) : null}

      {due.map((med) => (
        <Card key={med.id} style={styles.warnCard}>
          <View style={styles.row}>
            <IconBadge name="notifications-outline" tone="warn" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>Refill reminder: {med.name}</Text>
              <Text style={styles.cardSub}>
                {med.supplyDays} days of supply left
                {med.refillsLeft === 0 ? ' and no refills remaining.' : '.'}
              </Text>
            </View>
          </View>
          <Button label={`Refill ${medLabel(med)}`} onPress={() => router.navigate('/refills')} />
        </Card>
      ))}

      {hasModule(facility, 'forms') && prepLeft.length ? (
        <Card style={styles.warnCard}>
          <View style={styles.row}>
            <IconBadge name="alert-circle-outline" tone="warn" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>Prep: {prepLeft[0].title.toLowerCase()}</Text>
              <Text style={styles.cardSub}>{prepLeft[0].detail}</Text>
            </View>
          </View>
          <Button label={`Open ${moduleLabel(facility, 'forms').toLowerCase()}`} variant="ghost" onPress={() => router.navigate('/forms')} />
        </Card>
      ) : null}

      {hasModule(facility, 'results') ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="flask-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>
                {newResults.length ? `${newResults.length} new result${newResults.length === 1 ? '' : 's'}` : 'No new results'}
              </Text>
              <Text style={styles.cardSub}>
                {newResults.length ? newResults.map((r) => r.name).join(' · ') : "You've seen everything your care team has shared."}
              </Text>
            </View>
          </View>
          {newResults.length ? <Pill label="New" tone="accent" /> : null}
          <Button
            label={`Open ${moduleLabel(facility, 'results').toLowerCase()}`}
            variant={newResults.length ? 'primary' : 'ghost'}
            onPress={() => router.navigate('/results')}
          />
        </Card>
      ) : null}

      {hasModule(facility, 'careplan') ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="checkbox-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>
                {moduleLabel(facility, 'careplan')}: {plan.done} of {plan.total} done today
              </Text>
              <Text style={styles.cardSub}>
                {state.plan
                  .filter((i) => !i.done)
                  .map((i) => i.title)
                  .join(' · ') || 'All done for today.'}
              </Text>
            </View>
          </View>
          <ProgressBar percent={plan.percent} label={`${plan.percent} percent of today's plan done`} />
          <Button label={`Open ${moduleLabel(facility, 'careplan').toLowerCase()}`} variant="ghost" onPress={() => router.navigate('/careplan')} />
        </Card>
      ) : null}

      {hasModule(facility, 'forms') && formsLeft.length ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="document-text-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>
                {formsLeft.length} form{formsLeft.length === 1 ? '' : 's'} before your visit
              </Text>
              <Text style={styles.cardSub}>{formsLeft.map((f) => f.title).join(' · ')}</Text>
            </View>
          </View>
          <Button label="Fill them in now" variant="ghost" onPress={() => router.navigate('/forms')} />
        </Card>
      ) : null}

      {hasModule(facility, 'delivery') ? (
        <Card>
          <View style={styles.row}>
            <IconBadge name="cube-outline" />
            <View style={styles.grow}>
              <Text style={styles.cardTitle}>Delivery: {DELIVERY_STEPS[state.deliveryStep].toLowerCase()}</Text>
              <Text style={styles.cardSub}>2 prescriptions · arriving today</Text>
            </View>
          </View>
          <StepTracker steps={DELIVERY_STEPS} current={state.deliveryStep} />
          <Button label="Track delivery" variant="ghost" onPress={() => router.navigate('/delivery')} />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  blurb: { ...type.body, color: colors.slate },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  cardTitle: { ...type.bodyStrong, fontSize: 17, color: colors.ink },
  cardSub: { ...type.small, color: colors.slate, marginTop: 1 },
  percent: { fontSize: 22, fontWeight: '700', color: colors.ink },
  warnCard: { backgroundColor: colors.amberSoft, borderColor: '#EFD9A8' },
});
