/**
 * Adherence tracking: mark doses taken, report a missed dose with a reason,
 * and tell the care team what gets in the way (the barriers check-in).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { moduleLabel } from '@/data/facilities';
import { BARRIERS, MISS_REASONS, medLabel, type BarrierId, type Dose, type Medication, type MissReasonId } from '@/data/seed';
import { useFacility } from '@/state/facility';
import { adherence, useAppState, useDispatch } from '@/state/store';
import { Button, Card, Chip, ChipGroup, Divider, Pill, ProgressBar, Screen, SectionLabel, Toggle } from '@/ui/components';
import { colors, radius, space, type, useAccent } from '@/ui/theme';

function timeNow(): string {
  const d = new Date();
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h % 12 || 12}:${m < 10 ? '0' : ''}${m} ${h < 12 ? 'AM' : 'PM'}`;
}

export default function Medications() {
  const state = useAppState();
  const dispatch = useDispatch();
  const facility = useFacility();
  const { accent } = useAccent();

  const [missing, setMissing] = useState<Dose | null>(null);
  const [reason, setReason] = useState<MissReasonId | null>(null);
  const [note, setNote] = useState('');
  const [share, setShare] = useState(true);
  const [needReason, setNeedReason] = useState(false);

  const [picked, setPicked] = useState<BarrierId[]>([]);
  const [barrierNote, setBarrierNote] = useState('');
  const [sent, setSent] = useState(false);

  if (!facility) return null;

  const today = adherence(state.doses);
  const medOf = (dose: Dose): Medication | undefined => state.meds.find((m) => m.id === dose.medId);

  const openMissed = (dose: Dose) => {
    setMissing(dose);
    setReason(dose.reason ?? null);
    setNote(dose.note ?? '');
    setShare(dose.shared ?? true);
    setNeedReason(false);
  };
  const saveMissed = () => {
    if (!missing) return;
    if (!reason) {
      setNeedReason(true);
      return;
    }
    dispatch({ type: 'missDose', doseId: missing.id, reason, note: note.trim(), shared: share });
    setMissing(null);
  };
  const toggleBarrier = (id: BarrierId) => {
    setPicked((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));
  };
  const sendBarriers = () => {
    dispatch({ type: 'reportBarriers', ids: picked, note: barrierNote.trim() });
    setSent(true);
    setPicked([]);
    setBarrierNote('');
  };

  const missingMed = missing ? medOf(missing) : undefined;

  return (
    <Screen title={moduleLabel(facility, 'medications')} subtitle={`${today.taken} of ${today.total} doses taken today`}>
      <ProgressBar percent={today.percent} label={`${today.percent} percent of today's doses taken`} />

      <SectionLabel>Today</SectionLabel>
      <Card>
        {state.doses.map((dose, i) => {
          const med = medOf(dose);
          if (!med) return null;
          const label = medLabel(med);
          return (
            <View key={dose.id} style={styles.doseWrap}>
              {i > 0 ? <Divider /> : null}
              <View style={styles.dose}>
                <View style={[styles.dot, { backgroundColor: med.color }]} />
                <View style={styles.grow}>
                  <Text style={[styles.doseName, dose.status === 'taken' && styles.doseNameDone]}>{label}</Text>
                  <Text style={styles.doseSub}>
                    {dose.time} · {med.condition}
                  </Text>
                  {dose.status === 'taken' ? <Pill label={`Taken ${dose.takenAt ?? ''}`} tone="good" icon="checkmark" /> : null}
                  {dose.status === 'missed' ? (
                    <Pill label={`Missed · ${MISS_REASONS.find((r) => r.id === dose.reason)?.label ?? ''}`} tone="bad" />
                  ) : null}
                </View>
                {dose.status === 'due' ? (
                  <View style={styles.actions}>
                    <Pressable
                      onPress={() => openMissed(dose)}
                      accessibilityRole="button"
                      accessibilityLabel={`Report ${label} at ${dose.time} as missed`}
                      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
                      <Ionicons name="close" size={22} color={colors.coral} />
                    </Pressable>
                    <Pressable
                      onPress={() => dispatch({ type: 'takeDose', doseId: dose.id, at: timeNow() })}
                      accessibilityRole="button"
                      accessibilityLabel={`Mark ${label} at ${dose.time} as taken`}
                      style={({ pressed }) => [styles.iconButton, { borderColor: accent, backgroundColor: accent }, pressed && styles.pressed]}>
                      <Ionicons name="checkmark" size={22} color="#FFFFFF" />
                    </Pressable>
                  </View>
                ) : (
                  <Button
                    small
                    variant="ghost"
                    label={dose.status === 'taken' ? 'Undo' : 'Edit'}
                    accessibilityLabel={dose.status === 'taken' ? `Undo ${label} at ${dose.time}` : `Edit missed dose report for ${label}`}
                    onPress={() => (dose.status === 'taken' ? dispatch({ type: 'undoDose', doseId: dose.id }) : openMissed(dose))}
                  />
                )}
              </View>
            </View>
          );
        })}
      </Card>

      <SectionLabel>Check-in</SectionLabel>
      <Card>
        {sent ? (
          <>
            <Pill label="Shared with your care team" tone="good" icon="checkmark" />
            <Text style={styles.body}>Thanks. Someone will review your answers and follow up.</Text>
            <Text style={styles.demoNote}>Demo: nothing was sent.</Text>
            <Button label="Check in again" variant="ghost" onPress={() => setSent(false)} />
          </>
        ) : (
          <>
            <Text style={styles.cardTitle}>Is anything getting in the way?</Text>
            <Text style={styles.body}>Pick anything that makes it hard to take your medications.</Text>
            <ChipGroup>
              {BARRIERS.map((b) => (
                <Chip key={b.id} multi label={b.label} selected={picked.includes(b.id)} onPress={() => toggleBarrier(b.id)} />
              ))}
            </ChipGroup>
            <Text style={styles.fieldLabel} nativeID="barrierNoteLabel">
              Anything else? (optional)
            </Text>
            <TextInput
              value={barrierNote}
              onChangeText={setBarrierNote}
              multiline
              accessibilityLabelledBy="barrierNoteLabel"
              accessibilityLabel="Anything else, optional"
              style={styles.input}
            />
            <Button label="Send to my care team" disabled={picked.length === 0} onPress={sendBarriers} />
          </>
        )}
      </Card>

      <Modal visible={missing !== null} transparent animationType="slide" onRequestClose={() => setMissing(null)}>
        <View style={styles.scrim}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setMissing(null)} accessibilityLabel="Close" accessibilityRole="button" />
          <View style={styles.sheet} accessibilityViewIsModal>
            <ScrollView contentContainerStyle={styles.sheetBody} keyboardShouldPersistTaps="handled">
              <Text style={styles.sheetTitle} accessibilityRole="header">
                Report a missed dose
              </Text>
              <Text style={styles.body}>
                {missingMed ? medLabel(missingMed) : ''} · {missing?.time}
              </Text>

              <Text style={styles.fieldLabel}>What happened?</Text>
              <ChipGroup>
                {MISS_REASONS.map((r) => (
                  <Chip
                    key={r.id}
                    label={r.label}
                    selected={reason === r.id}
                    onPress={() => {
                      setReason(r.id);
                      setNeedReason(false);
                    }}
                  />
                ))}
              </ChipGroup>
              {needReason ? (
                <Text style={styles.error} accessibilityRole="alert">
                  Choose what happened.
                </Text>
              ) : null}

              <Text style={styles.fieldLabel} nativeID="missNoteLabel">
                Add a note (optional)
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                multiline
                accessibilityLabelledBy="missNoteLabel"
                accessibilityLabel="Add a note, optional"
                style={styles.input}
              />

              <View style={styles.switchRow}>
                <View style={styles.grow}>
                  <Text style={styles.cardTitle}>Share with my care team</Text>
                  <Text style={styles.doseSub}>They can follow up if you need help.</Text>
                </View>
                <Toggle value={share} onValueChange={setShare} label="Share with my care team" />
              </View>

              <Text style={styles.doseSub}>Not sure what to do about the missed dose? Ask before taking extra.</Text>
              <Button label="Save report" onPress={saveMissed} />
              <Button label="Cancel" variant="ghost" onPress={() => setMissing(null)} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1, gap: 3 },
  doseWrap: { gap: space.md },
  dose: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  dot: { width: 12, height: 12, borderRadius: 6 },
  doseName: { ...type.bodyStrong, color: colors.ink },
  doseNameDone: { color: colors.slate },
  doseSub: { ...type.small, color: colors.slate },
  actions: { flexDirection: 'row', gap: space.sm },
  iconButton: { width: 48, height: 48, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.rule2, backgroundColor: colors.card, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  cardTitle: { ...type.bodyStrong, color: colors.ink },
  body: { ...type.body, color: colors.slate },
  demoNote: { ...type.small, color: colors.amber },
  fieldLabel: { fontSize: 14.5, fontWeight: '700', color: colors.ink, marginTop: space.xs },
  input: { minHeight: 76, borderWidth: 1.5, borderColor: colors.rule2, borderRadius: radius.sm, padding: space.md, fontSize: 16, color: colors.ink, backgroundColor: '#FFFFFF', textAlignVertical: 'top' },
  error: { ...type.small, fontWeight: '700', color: colors.coral },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  scrim: { flex: 1, justifyContent: 'flex-end', alignItems: 'center', backgroundColor: 'rgba(22,33,31,0.5)' },
  sheet: { width: '100%', maxWidth: 480, maxHeight: '90%', backgroundColor: colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetBody: { padding: space.xl, gap: space.md },
  sheetTitle: { ...type.heading, color: colors.ink },
});
