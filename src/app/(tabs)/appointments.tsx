/**
 * Appointments, sessions and visits; "save my spot" for walk-in urgent
 * care. The reasons offered come from the facility type.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { moduleLabel, typeConfig } from '@/data/facilities';
import { dayLabel, nextWeekdays } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { useAppState, useDispatch } from '@/state/store';
import { Button, Card, Chip, ChipGroup, IconBadge, Pill, Screen, SectionLabel } from '@/ui/components';
import { colors, space, type } from '@/ui/theme';

const TIMES = ['Morning', 'Afternoon', 'Any time'];
const ARRIVALS = ['In 30 minutes', 'In 1 hour', 'In 2 hours'];

export default function Appointments() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();

  const [reason, setReason] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [time, setTime] = useState(TIMES[0]);
  const [sentFor, setSentFor] = useState<string | null>(null);

  if (!facility) return null;

  const cfg = typeConfig(facility);
  const isVisit = cfg.walkIn;
  const slots = isVisit ? ARRIVALS : nextWeekdays(5).map((n) => dayLabel(n));
  const ready = reason !== null && slot !== null;

  const send = () => {
    if (!reason || !slot) return;
    const when = isVisit ? `Today · arriving ${slot.toLowerCase()}` : `${slot} · ${time.toLowerCase()}`;
    dispatch({ type: 'requestAppointment', reason, when });
    setSentFor(when);
    setReason(null);
    setSlot(null);
  };

  return (
    <Screen title={moduleLabel(facility, 'appointments')} subtitle={facility.hours}>
      {isVisit ? (
        <Card style={styles.waitCard}>
          <View style={styles.row}>
            <IconBadge name="time-outline" tone="warn" />
            <View style={styles.grow}>
              <Text style={styles.title}>Estimated wait: about 25 minutes</Text>
              <Text style={styles.sub}>Sample figure. The live app shows the facility's real wait.</Text>
            </View>
          </View>
        </Card>
      ) : null}

      <SectionLabel>{isVisit ? 'Your visits' : 'Upcoming'}</SectionLabel>
      {state.appointments.length === 0 ? (
        <Card>
          <Text style={styles.sub}>{isVisit ? 'No visits saved yet.' : 'Nothing booked yet.'}</Text>
        </Card>
      ) : null}
      {state.appointments.map((a) => (
        <Card key={a.id}>
          <View style={styles.row}>
            <IconBadge name="calendar-outline" />
            <View style={styles.grow}>
              <Text style={styles.title}>{a.reason}</Text>
              <Text style={styles.sub}>{a.when}</Text>
            </View>
            <Pill label={a.status === 'confirmed' ? 'Confirmed' : 'Requested'} tone={a.status === 'confirmed' ? 'good' : 'warn'} />
          </View>
        </Card>
      ))}

      <SectionLabel>{isVisit ? 'Save my spot' : 'Request an appointment'}</SectionLabel>
      <Card>
        {sentFor ? (
          <>
            <Pill label={isVisit ? 'Spot saved' : 'Request sent'} tone="good" icon="checkmark" />
            <Text style={styles.body}>
              {isVisit
                ? `We'll expect you ${sentFor.replace('Today · arriving ', '')}.`
                : `${facility.name} will contact you to confirm a time on ${sentFor}.`}
            </Text>
            <Text style={styles.demoNote}>Demo: nothing was sent.</Text>
            <Button label={isVisit ? 'Save another spot' : 'Request another'} variant="ghost" onPress={() => setSentFor(null)} />
          </>
        ) : (
          <>
            <Text style={styles.field}>{isVisit ? 'What do you need to be seen for?' : 'What is it for?'}</Text>
            <ChipGroup>
              {cfg.visitReasons.map((r) => (
                <Chip key={r} label={r} selected={reason === r} onPress={() => setReason(r)} />
              ))}
            </ChipGroup>

            <Text style={styles.field}>{isVisit ? 'When will you arrive?' : 'Which day?'}</Text>
            <ChipGroup>
              {slots.map((s) => (
                <Chip key={s} label={s} selected={slot === s} onPress={() => setSlot(s)} />
              ))}
            </ChipGroup>

            {isVisit ? null : (
              <>
                <Text style={styles.field}>Time of day</Text>
                <ChipGroup>
                  {TIMES.map((t) => (
                    <Chip key={t} label={t} selected={time === t} onPress={() => setTime(t)} />
                  ))}
                </ChipGroup>
              </>
            )}

            <Button label={isVisit ? 'Save my spot' : 'Send request'} disabled={!ready} onPress={send} />
            {isVisit ? <Text style={styles.sub}>For a life-threatening emergency, call 911.</Text> : null}
          </>
        )}
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  grow: { flex: 1 },
  title: { ...type.bodyStrong, color: colors.ink },
  sub: { ...type.small, color: colors.slate },
  body: { ...type.body, color: colors.slate },
  demoNote: { ...type.small, color: colors.amber },
  field: { fontSize: 14.5, fontWeight: '700', color: colors.ink },
  waitCard: { backgroundColor: colors.amberSoft, borderColor: '#EFD9A8' },
});
